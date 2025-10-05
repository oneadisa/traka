import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { AccountVerificationResponse, BankInfo } from '../types';
import { AccountVerificationService } from '../utils/accountVerification';
import { ACCOUNT_VERIFICATION_ERRORS } from '../constants';

interface AccountVerificationModalProps {
  visible: boolean;
  onClose: () => void;
  onVerified: (response: AccountVerificationResponse) => void;
}

export const AccountVerificationModal: React.FC<AccountVerificationModalProps> = ({
  visible,
  onClose,
  onVerified,
}) => {
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBank, setSelectedBank] = useState<BankInfo | null>(null);
  const [showBankList, setShowBankList] = useState(false);

  const banks = AccountVerificationService.getBanks();

  const handleVerify = async () => {
    if (!bankCode.trim() || !accountNumber.trim()) {
      Alert.alert('Error', 'Please enter both bank code and account number');
      return;
    }

    if (!AccountVerificationService.isValidBankCode(bankCode)) {
      Alert.alert('Error', ACCOUNT_VERIFICATION_ERRORS.INVALID_BANK_CODE);
      return;
    }

    if (!AccountVerificationService.isValidAccountNumber(accountNumber)) {
      Alert.alert('Error', ACCOUNT_VERIFICATION_ERRORS.INVALID_ACCOUNT_NUMBER);
      return;
    }

    setIsLoading(true);
    try {
      const response = await AccountVerificationService.verifyAccount(
        bankCode,
        accountNumber
      );

      if (response.status === 'verified') {
        Alert.alert(
          'Account Verified',
          `Account Name: ${response.account_name}\nAccount Number: ${response.account_number}`,
          [
            {
              text: 'OK',
              onPress: () => {
                onVerified(response);
                handleClose();
              },
            },
          ]
        );
      } else {
        Alert.alert('Verification Failed', response.error || 'Unknown error');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to verify account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setBankCode('');
    setAccountNumber('');
    setSelectedBank(null);
    setShowBankList(false);
    onClose();
  };

  const handleBankSelect = (bank: BankInfo) => {
    setSelectedBank(bank);
    setBankCode(bank.code);
    setShowBankList(false);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Verify Bank Account</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.label}>Select Bank</Text>
            <TouchableOpacity
              style={styles.bankSelector}
              onPress={() => setShowBankList(!showBankList)}
            >
              <Text style={styles.bankSelectorText}>
                {selectedBank ? selectedBank.name : 'Select a bank'}
              </Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </TouchableOpacity>

            {showBankList && (
              <View style={styles.bankList}>
                {banks.map((bank) => (
                  <TouchableOpacity
                    key={bank.code}
                    style={styles.bankItem}
                    onPress={() => handleBankSelect(bank)}
                  >
                    <Text style={styles.bankItemText}>{bank.name}</Text>
                    <Text style={styles.bankCodeText}>{bank.code}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Bank Code</Text>
            <TextInput
              style={styles.input}
              value={bankCode}
              onChangeText={setBankCode}
              placeholder="Enter 3-digit bank code"
              keyboardType="numeric"
              maxLength={3}
              editable={!selectedBank}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Account Number</Text>
            <TextInput
              style={styles.input}
              value={accountNumber}
              onChangeText={setAccountNumber}
              placeholder="Enter 10-digit account number"
              keyboardType="numeric"
              maxLength={10}
            />
            <Text style={styles.helperText}>
              Format: {AccountVerificationService.formatAccountNumber('0123456789')}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.verifyButton, isLoading && styles.verifyButtonDisabled]}
            onPress={handleVerify}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.verifyButtonText}>Verify Account</Text>
            )}
          </TouchableOpacity>

          <View style={styles.testAccountsSection}>
            <Text style={styles.testAccountsTitle}>Test Accounts</Text>
            <Text style={styles.testAccountsText}>
              Use these test accounts to verify the integration:
            </Text>
            <Text style={styles.testAccountItem}>
              • GTBank: 058 - 0123456789 (ADEBAYO O.)
            </Text>
            <Text style={styles.testAccountItem}>
              • Access Bank: 044 - 1234567890 (CHIAMAKA E.)
            </Text>
            <Text style={styles.testAccountItem}>
              • First Bank: 011 - 2223334445 (SULAIMON K.)
            </Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  bankSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  bankSelectorText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownIcon: {
    fontSize: 12,
    color: '#666',
  },
  bankList: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginTop: 5,
    maxHeight: 200,
  },
  bankItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  bankItemText: {
    fontSize: 16,
    color: '#333',
  },
  bankCodeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
    color: '#333',
  },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  verifyButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  verifyButtonDisabled: {
    backgroundColor: '#ccc',
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  testAccountsSection: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  testAccountsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  testAccountsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  testAccountItem: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
});
