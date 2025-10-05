import { typography } from '../../styles/globalStyles';
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { useStore } from '../../store';
import { useToast } from '../../contexts/ToastContext';
import { Lock, Eye, EyeOff, AlertTriangle } from 'lucide-react-native';

type LockScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Lock'>;

interface Props {
  navigation: LockScreenNavigationProp;
}

export default function LockScreen({ navigation }: Props) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const maxAttempts = 5;
  
  const { verifyPin, resetPin, user, error, clearError } = useStore();
  const { showSuccess, showError, showInfo } = useToast();
  const pinInputRef = useRef<TextInput>(null);

  useEffect(() => {
    // Focus on PIN input when screen loads
    const timer = setTimeout(() => {
      pinInputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handlePinChange = (text: string) => {
    // Only allow numeric input
    const numericText = text.replace(/[^0-9]/g, '');
    setPin(numericText);
    
    // Auto-submit when PIN is complete (4-6 digits)
    if (numericText.length >= 4 && numericText.length <= 6) {
      handleVerifyPin(numericText);
    }
  };

  const handleVerifyPin = async (pinToVerify?: string) => {
    const pinValue = pinToVerify || pin;
    
    if (pinValue.length < 4) {
      showError('PIN must be at least 4 digits');
      return;
    }

    setIsLoading(true);
    clearError();

    try {
      const success = await verifyPin(pinValue);
      if (success) {
        showSuccess('PIN verified successfully!');
        // Navigation will be handled by the navigation component based on auth state
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        
        if (newAttempts >= maxAttempts) {
          Alert.alert(
            'Too Many Failed Attempts',
            'Your account has been locked due to too many failed PIN attempts. You can reset your PIN, but this will clear all your data except settings.',
            [
              {
                text: 'Cancel',
                style: 'cancel',
              },
              {
                text: 'Reset PIN',
                style: 'destructive',
                onPress: handleResetPin,
              },
            ]
          );
        } else {
          showError(`Invalid PIN. ${maxAttempts - newAttempts} attempts remaining.`);
        }
        
        setPin('');
        pinInputRef.current?.focus();
      }
    } catch (err) {
      showError('An error occurred while verifying PIN');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPin = async () => {
    Alert.alert(
      'Reset PIN',
      'This will clear all your data except settings. Are you sure you want to continue?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await resetPin();
              showInfo('PIN reset successfully. Please sign in again.');
              // Navigation will be handled by the navigation component
            } catch (err) {
              showError('Failed to reset PIN');
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleForgotPin = () => {
    Alert.alert(
      'Forgot PIN?',
      'If you forgot your PIN, you can reset it, but this will clear all your data except settings. Your expenses, categories, and other data will be lost.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset PIN',
          style: 'destructive',
          onPress: handleResetPin,
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.lockIconContainer}>
              <Lock size={48} color="#3498db" />
            </View>
            <Text style={styles.title}>Enter PIN</Text>
            <Text style={styles.subtitle}>
              {user?.email ? `Welcome back, ${user.email}` : 'Enter your PIN to continue'}
            </Text>
          </View>

          {/* PIN Input */}
          <View style={styles.pinContainer}>
            <View style={styles.pinInputWrapper}>
              <TextInput
                ref={pinInputRef}
                style={styles.pinInput}
                placeholder="Enter PIN"
                placeholderTextColor="#999"
                value={pin}
                onChangeText={handlePinChange}
                secureTextEntry={!showPin}
                keyboardType="numeric"
                maxLength={6}
                textAlign="center"
                accessibilityLabel="PIN input"
                accessibilityHint="Enter your 4-6 digit PIN"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPin(!showPin)}
                accessibilityLabel={showPin ? "Hide PIN" : "Show PIN"}
                accessibilityRole="button"
              >
                {showPin ? (
                  <EyeOff size={24} color="#666" />
                ) : (
                  <Eye size={24} color="#666" />
                )}
              </TouchableOpacity>
            </View>

            {/* PIN Dots */}
            <View style={styles.pinDots}>
              {[1, 2, 3, 4, 5, 6].map((index) => (
                <View
                  key={index}
                  style={[
                    styles.pinDot,
                    pin.length >= index && styles.pinDotFilled,
                  ]}
                />
              ))}
            </View>

            {/* Error Message */}
            {error && (
              <View style={styles.errorContainer}>
                <AlertTriangle size={16} color="#e74c3c" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Attempts Counter */}
            {attempts > 0 && attempts < maxAttempts && (
              <Text style={styles.attemptsText}>
                {maxAttempts - attempts} attempts remaining
              </Text>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.verifyButton, isLoading && styles.buttonDisabled]}
              onPress={() => handleVerifyPin()}
              disabled={isLoading || pin.length < 4}
              accessibilityLabel="Verify PIN"
              accessibilityRole="button"
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.verifyButtonText}>Verify PIN</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.forgotPinButton}
              onPress={handleForgotPin}
              accessibilityLabel="Forgot PIN"
              accessibilityRole="button"
            >
              <Text style={styles.forgotPinText}>Forgot PIN?</Text>
            </TouchableOpacity>
          </View>

          {/* Security Notice */}
          <View style={styles.securityNotice}>
            <AlertTriangle size={16} color="#f39c12" />
            <Text style={styles.securityNoticeText}>
              Your data is stored locally and protected by this PIN
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  lockIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: typography.bold,
    color: '#2c3e50',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
  },
  pinContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  pinInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e1e8ed',
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 20,
    minHeight: 60,
    width: '100%',
    maxWidth: 300,
  },
  pinInput: {
    flex: 1,
    fontSize: 24,
    fontFamily: typography.bold,
    color: '#2c3e50',
    letterSpacing: 4,
  },
  eyeIcon: {
    padding: 8,
  },
  pinDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  pinDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e1e8ed',
    marginHorizontal: 6,
  },
  pinDotFilled: {
    backgroundColor: '#3498db',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fdf2f2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    marginLeft: 6,
    fontFamily: typography.medium,
  },
  attemptsText: {
    color: '#e74c3c',
    fontSize: 14,
    fontFamily: typography.medium,
  },
  actions: {
    alignItems: 'center',
    marginBottom: 40,
  },
  verifyButton: {
    backgroundColor: '#3498db',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    marginBottom: 16,
    minHeight: 48,
    minWidth: 200,
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    fontSize: 16,
    fontFamily: typography.bold,
    color: '#fff',
  },
  forgotPinButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  forgotPinText: {
    fontSize: 14,
    color: '#3498db',
    fontFamily: typography.medium,
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3cd',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#f39c12',
  },
  securityNoticeText: {
    color: '#856404',
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
});