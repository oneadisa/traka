import { VERIFY_URL, FIRE_TXN_URL } from '../constants';

// TypeScript types for account verification
export interface VerifyInput {
  bank_code: string;
  account_number: string;
}

export interface VerifyOK {
  status: "verified";
  bank_code: string;
  account_number: string;
  account_name: string;
}

export interface VerifyError {
  error: "invalid_input" | "name_mismatch_or_not_found";
}

// TypeScript types for transaction simulation
export interface FireTransactionParams {
  bank_code: string;
  account_number: string;
  amount: number;
  currency?: string;
  category?: string;
  note?: string;
}

export interface TransactionResponse {
  event: "transaction.created";
  id: string;
  account_id: string;
  posted_at: string;
  amount: number;
  currency: string;
  account_number: string;
  bank_code: string;
  account_name: string;
  category?: string;
  description?: string;
  pending: boolean;
}

export interface TransactionError {
  error: "verification_failed";
}

/**
 * Verify a bank account using the Pipedream mock service
 * @param input - Bank code and account number to verify
 * @returns Promise<VerifyOK> - Account verification result
 * @throws Error - If verification fails or network error occurs
 */
export async function verifyAccount(input: VerifyInput): Promise<VerifyOK> {
  try {
    // Validate input
    if (!input.bank_code || !input.account_number) {
      throw new Error('Bank code and account number are required');
    }

    if (!/^\d{3}$/.test(input.bank_code)) {
      throw new Error('Bank code must be exactly 3 digits');
    }

    if (!/^\d{10}$/.test(input.account_number)) {
      throw new Error('Account number must be exactly 10 digits');
    }

    const response = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });

    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const textResponse = await response.text();
      console.error('Non-JSON response received:', textResponse);
      throw new Error(`Invalid response format. Expected JSON but received: ${contentType}`);
    }

    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      console.error('JSON parse error:', jsonError);
      const textResponse = await response.text();
      console.error('Response text:', textResponse);
      throw new Error('Failed to parse response as JSON. The server may be returning an error page.');
    }

    if (!response.ok) {
      const errorData = data as VerifyError;
      throw new Error(`Verification failed: ${errorData.error || 'Unknown error'}`);
    }

    const successData = data as VerifyOK;
    
    // Validate response structure
    if (!successData.status || successData.status !== 'verified') {
      throw new Error('Invalid response format from verification service');
    }

    return successData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error occurred during account verification');
  }
}

/**
 * Simulate a transaction using the Pipedream mock service
 * @param params - Transaction parameters including bank details, amount, and optional metadata
 * @returns Promise<TransactionResponse> - Transaction simulation result
 * @throws Error - If transaction simulation fails or network error occurs
 */
export async function fireTransaction(params: FireTransactionParams): Promise<TransactionResponse> {
  try {
    // Validate required parameters
    if (!params.bank_code || !params.account_number || params.amount === undefined) {
      throw new Error('Bank code, account number, and amount are required');
    }

    if (!/^\d{3}$/.test(params.bank_code)) {
      throw new Error('Bank code must be exactly 3 digits');
    }

    if (!/^\d{10}$/.test(params.account_number)) {
      throw new Error('Account number must be exactly 10 digits');
    }

    if (typeof params.amount !== 'number' || isNaN(params.amount)) {
      throw new Error('Amount must be a valid number');
    }

    // Prepare request body with defaults
    const requestBody = {
      bank_code: params.bank_code,
      account_number: params.account_number,
      amount: params.amount,
      currency: params.currency || 'NGN',
      merchant: params.merchant || undefined,
      note: params.note || undefined,
    };

    const response = await fetch(FIRE_TXN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const textResponse = await response.text();
      console.error('Non-JSON response received:', textResponse);
      throw new Error(`Invalid response format. Expected JSON but received: ${contentType}`);
    }

    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      console.error('JSON parse error:', jsonError);
      const textResponse = await response.text();
      console.error('Response text:', textResponse);
      throw new Error('Failed to parse response as JSON. The server may be returning an error page.');
    }

    if (!response.ok) {
      const errorData = data as TransactionError;
      throw new Error(`Transaction simulation failed: ${errorData.error || 'Unknown error'}`);
    }

    const successData = data as TransactionResponse;
    
    // Validate response structure
    if (!successData.event || successData.event !== 'transaction.created') {
      throw new Error('Invalid response format from transaction service');
    }

    return successData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error occurred during transaction simulation');
  }
}

/**
 * Helper function to create a quick transaction with minimal parameters
 * @param bankCode - 3-digit bank code
 * @param accountNumber - 10-digit account number
 * @param amount - Transaction amount (negative for expenses)
 * @param merchantName - Optional merchant name
 * @param category - Optional merchant category
 * @param note - Optional transaction note
 * @returns Promise<TransactionResponse> - Transaction simulation result
 */
export async function createQuickTransaction(
  bankCode: string,
  accountNumber: string,
  amount: number,
  merchantName?: string,
  category?: string,
  note?: string
): Promise<TransactionResponse> {
  const merchant = merchantName ? {
    name: merchantName,
    category: category || 'other'
  } : undefined;

  return fireTransaction({
    bank_code: bankCode,
    account_number: accountNumber,
    amount,
    currency: 'NGN',
    merchant,
    note,
  });
}

/**
 * Helper function to validate bank code format
 * @param bankCode - Bank code to validate
 * @returns boolean - True if valid, false otherwise
 */
export function isValidBankCode(bankCode: string): boolean {
  return /^\d{3}$/.test(bankCode);
}

/**
 * Helper function to validate account number format
 * @param accountNumber - Account number to validate
 * @returns boolean - True if valid, false otherwise
 */
export function isValidAccountNumber(accountNumber: string): boolean {
  return /^\d{10}$/.test(accountNumber);
}

/**
 * Helper function to format amount for display
 * @param amount - Amount to format
 * @param currency - Currency code (default: NGN)
 * @returns string - Formatted amount string
 */
export function formatAmount(amount: number, currency: string = 'NGN'): string {
  const absAmount = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(absAmount);
  
  return amount < 0 ? `-${formatted}` : formatted;
}
