import { 
  TransactionSimulationRequest, 
  TransactionSimulationResponse,
  Merchant 
} from '../types';
import { FIRE_TXN_URL } from '../constants';

export class TransactionSimulationService {
  private static readonly FIRE_TXN_URL = FIRE_TXN_URL;

  /**
   * Simulate a transaction using the Pipedream mock service
   */
  static async simulateTransaction(
    request: TransactionSimulationRequest
  ): Promise<TransactionSimulationResponse> {
    try {
      // Validate required fields
      if (!request.bank_code || !request.account_number || request.amount === undefined) {
        throw new Error('Missing required fields: bank_code, account_number, and amount');
      }

      // Validate bank code format
      if (!/^\d{3}$/.test(request.bank_code)) {
        throw new Error('Bank code must be 3 digits');
      }

      // Validate account number format
      if (!/^\d{10}$/.test(request.account_number)) {
        throw new Error('Account number must be 10 digits');
      }

      const response = await fetch(this.FIRE_TXN_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Transaction simulation failed');
      }

      return data as TransactionSimulationResponse;
    } catch (error) {
      console.error('Transaction simulation error:', error);
      throw error;
    }
  }

  /**
   * Create a quick transaction simulation with common parameters
   */
  static async createQuickTransaction(
    bankCode: string,
    accountNumber: string,
    amount: number,
    merchantName: string,
    category: string,
    note?: string
  ): Promise<TransactionSimulationResponse> {
    const merchant: Merchant = {
      name: merchantName,
      category: category,
    };

    return this.simulateTransaction({
      bank_code: bankCode,
      account_number: accountNumber,
      amount: amount,
      currency: 'NGN',
      merchant: merchant,
      note: note,
    });
  }

  /**
   * Get predefined merchants for quick testing
   */
  static getPredefinedMerchants(): { name: string; category: string }[] {
    return [
      { name: 'Jumia', category: 'shopping' },
      { name: 'Konga', category: 'shopping' },
      { name: 'Uber', category: 'transport' },
      { name: 'Bolt', category: 'transport' },
      { name: 'Netflix', category: 'entertainment' },
      { name: 'Spotify', category: 'entertainment' },
      { name: 'Amazon', category: 'shopping' },
      { name: 'Paystack', category: 'payment' },
      { name: 'Flutterwave', category: 'payment' },
      { name: 'GTBank ATM', category: 'banking' },
      { name: 'Access Bank ATM', category: 'banking' },
      { name: 'First Bank ATM', category: 'banking' },
      { name: 'Shell', category: 'fuel' },
      { name: 'Total', category: 'fuel' },
      { name: 'Shoprite', category: 'groceries' },
      { name: 'Spar', category: 'groceries' },
      { name: 'KFC', category: 'food' },
      { name: 'McDonald\'s', category: 'food' },
      { name: 'Domino\'s', category: 'food' },
      { name: 'Lagos State Water', category: 'utilities' },
    ];
  }

  /**
   * Get predefined transaction amounts for testing
   */
  static getPredefinedAmounts(): number[] {
    return [
      -500,    // Small expense
      -1500,   // Medium expense
      -5000,   // Large expense
      -15000,  // Very large expense
      -50000,  // Major expense
      -100000, // Huge expense
    ];
  }

  /**
   * Format amount for display
   */
  static formatAmount(amount: number, currency: string = 'NGN'): string {
    const absAmount = Math.abs(amount);
    const formatted = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(absAmount);
    
    return amount < 0 ? `-${formatted}` : formatted;
  }

  /**
   * Convert transaction response to expense format
   */
  static convertToExpense(
    transaction: TransactionSimulationResponse,
    categoryId: string
  ): {
    id: string;
    title: string;
    amount: number;
    currency: string;
    categoryId: string;
    date: string;
    notes?: string;
    paymentMethod: 'transfer';
    tags?: string[];
    createdAt: string;
    updatedAt: string;
  } {
    return {
      id: transaction.id,
      title: transaction.merchant?.name || 'Transaction',
      amount: Math.abs(transaction.amount), // Convert to positive for expense
      currency: transaction.currency,
      categoryId: categoryId,
      date: transaction.posted_at.split('T')[0], // Extract date part
      notes: transaction.description || undefined,
      paymentMethod: 'transfer',
      tags: transaction.merchant?.category ? [transaction.merchant.category] : undefined,
      createdAt: transaction.posted_at,
      updatedAt: transaction.posted_at,
    };
  }
}
