import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { X, CheckCircle, XCircle, Building2, CreditCard, DollarSign, FileText, ShoppingCart, Utensils, Car, Film, Zap, Heart, BookOpen, Package } from 'lucide-react-native';
import { createGlobalStyles } from '../styles/globalStyles';
import { useTheme } from '../contexts/ThemeContext';
import { AccountVerificationService } from '../utils/accountVerification';
import { useToast } from '../contexts/ToastContext';
import { useStore } from '../store';
import { fireTransaction } from '../utils/demoApi';

interface TransactionSimulationModalProps {
  visible: boolean;
  onClose: () => void;
}

const EXPENSE_CATEGORIES = [
  { value: 'shopping', label: 'Shopping', icon: ShoppingCart },
  { value: 'food', label: 'Food & Dining', icon: Utensils },
  { value: 'transport', label: 'Transportation', icon: Car },
  { value: 'entertainment', label: 'Entertainment', icon: Film },
  { value: 'utilities', label: 'Utilities', icon: Zap },
  { value: 'healthcare', label: 'Healthcare', icon: Heart },
  { value: 'education', label: 'Education', icon: BookOpen },
  { value: 'other', label: 'Other', icon: Package },
];

const RECIPIENT_ACCOUNTS = [
  { name: 'ADEBAYO O.', bank: 'GTBank', code: '058', account: '0123456789' },
  { name: 'CHIAMAKA E.', bank: 'Access Bank', code: '044', account: '1234567890' },
  { name: 'SULAIMON K.', bank: 'First Bank', code: '011', account: '2223334445' },
];

export default function TransactionSimulationModal({ visible, onClose }: TransactionSimulationModalProps) {
  const [bankCode, setBankCode] = useState('058');
  const [accountNumber, setAccountNumber] = useState('0123456789');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('NGN');
  const [expenseCategory, setExpenseCategory] = useState('shopping');
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const { showSuccess, showError, showInfo } = useToast();
  const { addExpense, categories } = useStore();

  const handleSimulateTransaction = async () => {
    if (!bankCode || !accountNumber || !amount) {
      showError('Missing Information', 'Please enter bank code, account number, and amount');
      return;
    }

    if (!/^\d{3}$/.test(bankCode)) {
      showError('Invalid Bank Code', 'Bank code must be exactly 3 digits');
      return;
    }

    if (!/^\d{10}$/.test(accountNumber)) {
      showError('Invalid Account Number', 'Account number must be exactly 10 digits');
      return;
    }

    const amountValue = parseFloat(amount);
    if (isNaN(amountValue) || amountValue <= 0) {
      showError('Invalid Amount', 'Please enter a valid amount greater than 0');
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      showInfo('Simulating Transaction', 'Creating transaction and adding to your expenses...');

      // Step 1: Verify account first
      let verifyResponse;
      try {
        verifyResponse = await AccountVerificationService.verifyAccount(bankCode, accountNumber);
        if (verifyResponse.status !== 'verified') {
          showError('Account Verification Failed', 'Please use a valid test account');
          return;
        }
      } catch (verifyError) {
        console.warn('Account verification failed, proceeding with mock verification:', verifyError);
        // Create a mock verification response for demo purposes
        verifyResponse = {
          status: 'verified' as const,
          bank_code: bankCode,
          account_number: accountNumber,
          account_name: 'Demo Account',
        };
        showInfo('Using Mock Verification', 'Pipedream service unavailable, using local verification');
      }

      // Step 2: Fire transaction
      const transactionResponse = await fireTransaction({
        bank_code: bankCode,
        account_number: accountNumber,
        amount: -Math.abs(amountValue), // Negative for expense
        currency: currency,
        category: expenseCategory,
        note: note || 'Transfer to verified account',
      });

      setResult(transactionResponse);

      // Step 3: Map transaction to expense and add to store
      const expenseData = mapTransactionToExpense(transactionResponse);
      const success = await addExpense(expenseData);

      if (success) {
        showSuccess(
          'Transfer Successful!', 
          `Transfer of ${currency} ${Math.abs(amountValue).toLocaleString()} completed and added to your expenses`
        );
        setResult({ ...transactionResponse, addedToExpenses: true });
        
        // Auto-close modal after 2 seconds
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        showError('Transfer Failed', 'Transfer was created but failed to add to expenses');
        setResult({ ...transactionResponse, addedToExpenses: false });
      }

    } catch (error) {
      console.error('Transaction simulation error:', error);
      
      // Check if it's a Pipedream error
      if (error instanceof Error && error.message.includes('JSON')) {
        showError(
          'Pipedream Service Error', 
          'The demo service is temporarily unavailable. Creating a local transaction instead.'
        );
        
        // Create a local mock transaction
        const mockTransaction = {
          event: 'transaction.created',
          id: `txn_mock_${Date.now()}`,
          account_id: `acc_${bankCode}_${accountNumber}`,
          posted_at: new Date().toISOString(),
          amount: -Math.abs(amountValue),
          currency: currency,
          account_number: accountNumber,
          bank_code: bankCode,
          account_name: 'Demo Account',
          category: expenseCategory,
          description: note || 'Transfer to verified account',
          pending: false,
        };
        
        setResult(mockTransaction);
        
        // Map transaction to expense and add to store
        const expenseData = mapTransactionToExpense(mockTransaction);
        const success = await addExpense(expenseData);
        
        if (success) {
          showSuccess(
            'Mock Transfer Created!', 
            `Local transaction created and added to your expenses. Amount: ${currency} ${Math.abs(amountValue).toLocaleString()}`
          );
          setResult({ ...mockTransaction, addedToExpenses: true });
          
          // Auto-close modal after 2 seconds
          setTimeout(() => {
            onClose();
          }, 2000);
        } else {
          showError('Mock Transfer Failed', 'Failed to add local transaction to expenses');
          setResult({ ...mockTransaction, addedToExpenses: false });
        }
      } else {
        showError('Transfer Failed', 'Failed to simulate transaction. Please check your connection and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const mapTransactionToExpense = (txn: any) => {
    // Helper function to suggest category based on transaction category
    const suggestCategory = (txnCategory: string): string => {
      const categoryMap: { [key: string]: string } = {
        'shopping': 'Shopping',
        'food': 'Food & Dining',
        'transport': 'Transportation',
        'entertainment': 'Entertainment',
        'utilities': 'Utilities',
        'healthcare': 'Healthcare',
        'education': 'Education',
        'banking': 'Other',
        'other': 'Other',
      };
      return categoryMap[txnCategory] || 'Other';
    };

    // Use category from transaction response, fallback to expenseCategory
    const txnCategory = txn.category || expenseCategory;
    const suggestedCategoryName = suggestCategory(txnCategory);
    const category = categories.find(cat => 
      cat.name === suggestedCategoryName
    ) || categories.find(cat => cat.name === 'Other') || categories[0];

    const recipientName = RECIPIENT_ACCOUNTS.find(acc => 
      acc.code === txn.bank_code && acc.account === txn.account_number
    )?.name || 'Verified Account';

    return {
      title: `Transfer to ${recipientName}`,
      amount: Math.abs(txn.amount),
      currency: txn.currency || 'NGN',
      categoryId: category.id,
      date: txn.posted_at.split('T')[0],
      notes: txn.description || note,
      paymentMethod: 'transfer' as const,
      tags: [txnCategory],
    };
  };

  const handleClear = () => {
    setBankCode('058');
    setAccountNumber('0123456789');
    setAmount('');
    setCurrency('NGN');
    setExpenseCategory('shopping');
    setNote('');
    setResult(null);
  };

  const handleQuickRecipient = (recipient: { name: string; bank: string; code: string; account: string }) => {
    setBankCode(recipient.code);
    setAccountNumber(recipient.account);
  };

  const getBankName = (code: string) => {
    const bank = AccountVerificationService.getBankByCode(code);
    return bank ? bank.name : 'Unknown Bank';
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.borderLight }]}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Simulate Transaction</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Instructions */}
          <View style={[styles.instructionsContainer, { backgroundColor: theme.colors.success + '20' }]}>
            <Text style={[styles.instructionsTitle, { color: theme.colors.success }]}>Send Money to Verified Account</Text>
            <Text style={[styles.instructionsText, { color: theme.colors.success }]}>
              Transfer money to a verified account. This creates a real transaction via Pipedream 
              and automatically adds it as an expense in your list.
            </Text>
          </View>

          {/* Recipient Account Details */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Recipient Account</Text>
            
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Bank Code (3 digits)</Text>
              <View style={[styles.inputWrapper, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                <Building2 size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.colors.text }]}
                  value={bankCode}
                  onChangeText={setBankCode}
                  placeholder="e.g., 058 for GTBank"
                  placeholderTextColor={theme.colors.textTertiary}
                  keyboardType="numeric"
                  maxLength={3}
                  editable={!isLoading}
                />
              </View>
              {bankCode && (
                <Text style={[styles.bankName, { color: theme.colors.textSecondary }]}>
                  {getBankName(bankCode)}
                </Text>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Account Number (10 digits)</Text>
              <View style={[styles.inputWrapper, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                <CreditCard size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.colors.text }]}
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  placeholder="e.g., 0123456789"
                  placeholderTextColor={theme.colors.textTertiary}
                  keyboardType="numeric"
                  maxLength={10}
                  editable={!isLoading}
                />
              </View>
            </View>
          </View>

          {/* Transaction Details */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Transaction Details</Text>
            
            <View style={styles.amountRow}>
              <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Amount</Text>
                <View style={[styles.inputWrapper, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                  <DollarSign size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: theme.colors.text }]}
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0.00"
                    placeholderTextColor={theme.colors.textTertiary}
                    keyboardType="numeric"
                    editable={!isLoading}
                  />
                </View>
              </View>
              
              <View style={[styles.inputContainer, { flex: 0.5, marginLeft: 8 }]}>
                <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Currency</Text>
                <View style={[styles.inputWrapper, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                  <TextInput
                    style={[styles.input, { color: theme.colors.text }]}
                    value={currency}
                    onChangeText={setCurrency}
                    placeholder="NGN"
                    placeholderTextColor={theme.colors.textTertiary}
                    editable={!isLoading}
                  />
                </View>
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Expense Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                {EXPENSE_CATEGORIES.map((category) => {
                  const IconComponent = category.icon;
                  return (
                    <TouchableOpacity
                      key={category.value}
                      style={[
                        styles.categoryChip,
                        { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight },
                        expenseCategory === category.value && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
                      ]}
                      onPress={() => setExpenseCategory(category.value)}
                      disabled={isLoading}
                    >
                      <IconComponent size={16} color={expenseCategory === category.value ? theme.colors.white : theme.colors.text} />
                      <Text style={[
                        styles.categoryChipLabel,
                        { color: theme.colors.text },
                        expenseCategory === category.value && { color: theme.colors.white }
                      ]}>
                        {category.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Note (Optional)</Text>
              <View style={[styles.inputWrapper, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                <FileText size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.colors.text }]}
                  value={note}
                  onChangeText={setNote}
                  placeholder="Add a note about this transaction"
                  placeholderTextColor={theme.colors.textTertiary}
                  multiline
                  numberOfLines={2}
                  editable={!isLoading}
                />
              </View>
            </View>
          </View>

          {/* Quick Recipients */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Quick Recipients</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.merchantScroll}>
              {RECIPIENT_ACCOUNTS.map((recipient, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.merchantChip, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}
                  onPress={() => handleQuickRecipient(recipient)}
                  disabled={isLoading}
                >
                  <Text style={[styles.merchantChipText, { color: theme.colors.text }]}>{recipient.name}</Text>
                  <Text style={[styles.merchantChipSubtext, { color: theme.colors.textSecondary }]}>{recipient.bank}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={[styles.simulateButton, { backgroundColor: theme.colors.success }, isLoading && { backgroundColor: theme.colors.textTertiary }]}
              onPress={handleSimulateTransaction}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={theme.colors.white} size="small" />
              ) : (
                <Text style={[styles.simulateButtonText, { color: theme.colors.white }]}>Send Transfer</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.clearButton, { borderColor: theme.colors.borderLight }]}
              onPress={handleClear}
              disabled={isLoading}
            >
              <Text style={[styles.clearButtonText, { color: theme.colors.textSecondary }]}>Clear All</Text>
            </TouchableOpacity>
          </View>

          {/* Results */}
          {result && (
            <View style={[styles.resultContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
              <Text style={[styles.resultTitle, { color: theme.colors.text }]}>Transaction Result</Text>
              
              <View style={styles.resultItem}>
                <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Status:</Text>
                <View style={styles.statusContainer}>
                  <CheckCircle size={16} color={theme.colors.success} />
                  <Text style={[styles.statusText, { color: theme.colors.success }]}>
                    {result.addedToExpenses ? 'Created & Added' : 'Created Only'}
                  </Text>
                </View>
              </View>

              <View style={styles.resultItem}>
                <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Transaction ID:</Text>
                <Text style={[styles.resultValue, { color: theme.colors.text }]}>{result.id}</Text>
              </View>

              <View style={styles.resultItem}>
                <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Amount:</Text>
                <Text style={[styles.resultValue, { color: theme.colors.text }]}>
                  {result.currency} {Math.abs(result.amount).toLocaleString()}
                </Text>
              </View>

              <View style={styles.resultItem}>
                <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Recipient:</Text>
                <Text style={[styles.resultValue, { color: theme.colors.text }]}>{result.account_name || 'N/A'}</Text>
              </View>

              <View style={styles.resultItem}>
                <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Date:</Text>
                <Text style={[styles.resultValue, { color: theme.colors.text }]}>
                  {new Date(result.posted_at).toLocaleDateString()}
                </Text>
              </View>

              {result.addedToExpenses && (
                <View style={[styles.successNote, { backgroundColor: theme.colors.success + '20' }]}>
                  <CheckCircle size={16} color={theme.colors.success} />
                  <Text style={[styles.successNoteText, { color: theme.colors.success }]}>
                    Transaction has been added to your expense list!
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  instructionsContainer: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 14,
    lineHeight: 20,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  bankName: {
    fontSize: 14,
    marginTop: 4,
    fontStyle: 'italic',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  categoryScroll: {
    marginTop: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryChipLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  merchantScroll: {
    marginTop: 8,
  },
  merchantChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  merchantChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  merchantChipSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  actionContainer: {
    marginBottom: 24,
  },
  simulateButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  simulateButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: 'transparent',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  resultContainer: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultLabel: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  resultValue: {
    fontSize: 14,
    flex: 2,
    textAlign: 'right',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 2,
    justifyContent: 'flex-end',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  successNote: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  successNoteText: {
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
  },
});