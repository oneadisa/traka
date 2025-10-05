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
} from 'react-native';
import { X, CheckCircle, XCircle, Building2, CreditCard } from 'lucide-react-native';
import { createGlobalStyles } from '../styles/globalStyles';
import { useTheme } from '../contexts/ThemeContext';
import { AccountVerificationService } from '../utils/accountVerification';
import { useToast } from '../contexts/ToastContext';

interface LiveAccountTestModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function LiveAccountTestModal({ visible, onClose }: LiveAccountTestModalProps) {
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const { showSuccess, showError, showInfo } = useToast();

  const handleTest = async () => {
    if (!bankCode || !accountNumber) {
      showError('Missing Information', 'Please enter both bank code and account number');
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

    setIsLoading(true);
    setResult(null);

    try {
      const response = await AccountVerificationService.verifyAccount(bankCode, accountNumber);
      setResult(response);
      
      if (response.status === 'verified') {
        showSuccess(
          'Account Verified!', 
          `Account belongs to: ${response.account_name}`
        );
      } else {
        showError(
          'Verification Failed', 
          response.error === 'name_mismatch_or_not_found' 
            ? 'Account not found in test database' 
            : 'Invalid account details'
        );
      }
    } catch (error) {
      console.error('Live test error:', error);
      showError('Test Failed', 'Network error or invalid response');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setBankCode('');
    setAccountNumber('');
    setResult(null);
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
          <Text style={[styles.title, { color: theme.colors.text }]}>Live Account Test</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Instructions */}
          <View style={[styles.instructionsContainer, { backgroundColor: theme.colors.primary + '20' }]}>
            <Text style={[styles.instructionsTitle, { color: theme.colors.primary }]}>Test Account Verification</Text>
            <Text style={[styles.instructionsText, { color: theme.colors.primary }]}>
              Enter any bank account details to test the verification system. 
              This will make a real API call to your Pipedream workflow.
            </Text>
          </View>

          {/* Bank Code Input */}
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

          {/* Account Number Input */}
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

          {/* Test Button */}
          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: theme.colors.primary }, isLoading && { backgroundColor: theme.colors.textTertiary }]}
            onPress={handleTest}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={theme.colors.white} size="small" />
            ) : (
              <Text style={[styles.testButtonText, { color: theme.colors.white }]}>Test Account</Text>
            )}
          </TouchableOpacity>

          {/* Clear Button */}
          <TouchableOpacity
            style={[styles.clearButton, { borderColor: theme.colors.borderLight }]}
            onPress={handleClear}
            disabled={isLoading}
          >
            <Text style={[styles.clearButtonText, { color: theme.colors.textSecondary }]}>Clear</Text>
          </TouchableOpacity>

          {/* Results */}
          {result && (
            <View style={[styles.resultContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
              <Text style={[styles.resultTitle, { color: theme.colors.text }]}>Test Result</Text>
              
              <View style={styles.resultItem}>
                <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Status:</Text>
                <View style={styles.statusContainer}>
                  {result.status === 'verified' ? (
                    <CheckCircle size={16} color={theme.colors.success} />
                  ) : (
                    <XCircle size={16} color={theme.colors.error} />
                  )}
                  <Text style={[
                    styles.statusText,
                    { color: result.status === 'verified' ? theme.colors.success : theme.colors.error }
                  ]}>
                    {result.status === 'verified' ? 'Verified' : 'Failed'}
                  </Text>
                </View>
              </View>

              {result.status === 'verified' && (
                <>
                  <View style={styles.resultItem}>
                    <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Account Name:</Text>
                    <Text style={[styles.resultValue, { color: theme.colors.text }]}>{result.account_name}</Text>
                  </View>
                  <View style={styles.resultItem}>
                    <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Bank Code:</Text>
                    <Text style={[styles.resultValue, { color: theme.colors.text }]}>{result.bank_code}</Text>
                  </View>
                  <View style={styles.resultItem}>
                    <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Account Number:</Text>
                    <Text style={[styles.resultValue, { color: theme.colors.text }]}>{result.account_number}</Text>
                  </View>
                </>
              )}

              {result.status === 'error' && (
                <View style={styles.resultItem}>
                  <Text style={[styles.resultLabel, { color: theme.colors.textSecondary }]}>Error:</Text>
                  <Text style={[styles.resultValue, { color: theme.colors.error }]}>
                    {result.error === 'name_mismatch_or_not_found' 
                      ? 'Account not found in test database' 
                      : 'Invalid account details'}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Quick Test Accounts */}
          <View style={[styles.quickTestContainer, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.quickTestTitle, { color: theme.colors.text }]}>Quick Test Accounts</Text>
            <Text style={[styles.quickTestText, { color: theme.colors.textSecondary }]}>
              These are pre-configured test accounts that will always work:
            </Text>
            
            <TouchableOpacity
              style={[styles.quickTestButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}
              onPress={() => {
                setBankCode('058');
                setAccountNumber('0123456789');
              }}
              disabled={isLoading}
            >
              <Text style={[styles.quickTestButtonText, { color: theme.colors.text }]}>GTBank: 0123456789 (ADEBAYO O.)</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.quickTestButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}
              onPress={() => {
                setBankCode('044');
                setAccountNumber('1234567890');
              }}
              disabled={isLoading}
            >
              <Text style={[styles.quickTestButtonText, { color: theme.colors.text }]}>Access: 1234567890 (CHIAMAKA E.)</Text>
            </TouchableOpacity>
          </View>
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
  inputContainer: {
    marginBottom: 20,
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
  testButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  testButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: 'transparent',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 24,
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  resultContainer: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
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
  quickTestContainer: {
    padding: 16,
    borderRadius: 12,
  },
  quickTestTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  quickTestText: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  quickTestButton: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  quickTestButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
