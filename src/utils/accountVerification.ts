import { 
  AccountVerificationRequest, 
  AccountVerificationResponse, 
  BankInfo 
} from '../types';
import { 
  VERIFY_URL, 
  NIGERIAN_BANKS, 
  ACCOUNT_VERIFICATION_ERRORS 
} from '../constants';

export class AccountVerificationService {
  private static readonly VERIFY_URL = VERIFY_URL;

  /**
   * Verify a bank account using the Pipedream mock service
   */
  static async verifyAccount(
    bankCode: string, 
    accountNumber: string
  ): Promise<AccountVerificationResponse> {
    try {
      // Validate input format
      if (!/^\d{3}$/.test(bankCode)) {
        throw new Error(ACCOUNT_VERIFICATION_ERRORS.INVALID_BANK_CODE);
      }
      
      if (!/^\d{10}$/.test(accountNumber)) {
        throw new Error(ACCOUNT_VERIFICATION_ERRORS.INVALID_ACCOUNT_NUMBER);
      }

      const request: AccountVerificationRequest = {
        bank_code: bankCode,
        account_number: accountNumber,
      };

      const response = await fetch(this.VERIFY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          status: 'error',
          error: data.error === 'name_mismatch_or_not_found' ? 'name_mismatch_or_not_found' : 'invalid_input',
        };
      }

      return {
        status: 'verified',
        bank_code: data.bank_code,
        account_number: data.account_number,
        account_name: data.account_name,
      };
    } catch (error) {
      console.error('Account verification error:', error);
      return {
        status: 'error',
        error: 'invalid_input', // Default to invalid_input for any error
      };
    }
  }

  /**
   * Get all available Nigerian banks
   */
  static getBanks(): BankInfo[] {
    return NIGERIAN_BANKS;
  }

  /**
   * Find bank by code
   */
  static getBankByCode(code: string): BankInfo | undefined {
    return NIGERIAN_BANKS.find(bank => bank.code === code);
  }

  /**
   * Validate bank code format
   */
  static isValidBankCode(code: string): boolean {
    return /^\d{3}$/.test(code);
  }

  /**
   * Validate account number format
   */
  static isValidAccountNumber(accountNumber: string): boolean {
    return /^\d{10}$/.test(accountNumber);
  }

  /**
   * Format account number for display (e.g., 0123456789 -> 0123 4567 89)
   */
  static formatAccountNumber(accountNumber: string): string {
    if (!this.isValidAccountNumber(accountNumber)) {
      return accountNumber;
    }
    return accountNumber.replace(/(\d{4})(\d{4})(\d{2})/, '$1 $2 $3');
  }
}
