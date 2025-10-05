import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Animated, Vibration } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Fingerprint, Shield, Lock, ChevronLeft } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MainStackParamList } from '../../navigation';
import { useStore } from '../../store';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../../styles/globalStyles';
import { useTheme } from '../../contexts/ThemeContext';

type Props = NativeStackScreenProps<MainStackParamList, 'Auth'>;

// Optional feature: Simple PIN-based authentication
export default function AuthModal({ navigation }: Props) {
  const { settings, updateSettings } = useStore();
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const [pin, setPin] = useState('');
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [confirmPin, setConfirmPin] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTime, setLockTime] = useState(0);
  
  const shakeAnimation = useRef(new Animated.Value(0)).current;

  const PIN_LENGTH = 4;
  const MAX_ATTEMPTS = 3;
  const LOCK_DURATION = 30000; // 30 seconds

  useEffect(() => {
    checkPinExists();
    checkLockStatus();
  }, []);

  const checkPinExists = async () => {
    try {
      const savedPin = await AsyncStorage.getItem('@et/user_pin');
      setIsSetupMode(!savedPin);
    } catch (error) {
      console.error('Error checking PIN:', error);
    }
  };

  const checkLockStatus = async () => {
    try {
      const lockData = await AsyncStorage.getItem('@et/auth_lock');
      if (lockData) {
        const { timestamp } = JSON.parse(lockData);
        const timeLeft = LOCK_DURATION - (Date.now() - timestamp);
        
        if (timeLeft > 0) {
          setIsLocked(true);
          setLockTime(Math.ceil(timeLeft / 1000));
          
          const timer = setInterval(() => {
            setLockTime(prev => {
              if (prev <= 1) {
                setIsLocked(false);
                clearInterval(timer);
                AsyncStorage.removeItem('@et/auth_lock');
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        }
      }
    } catch (error) {
      console.error('Error checking lock status:', error);
    }
  };

  const lockApp = async () => {
    try {
      await AsyncStorage.setItem('@et/auth_lock', JSON.stringify({
        timestamp: Date.now()
      }));
      setIsLocked(true);
      setLockTime(Math.ceil(LOCK_DURATION / 1000));
      
      const timer = setInterval(() => {
        setLockTime(prev => {
          if (prev <= 1) {
            setIsLocked(false);
            clearInterval(timer);
            AsyncStorage.removeItem('@et/auth_lock');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      console.error('Error locking app:', error);
    }
  };

  const shakePinInput = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]).start();
    
    Vibration.vibrate(200);
  };

  const handlePinInput = (digit: string) => {
    if (pin.length < PIN_LENGTH) {
      const newPin = pin + digit;
      setPin(newPin);
      
      if (newPin.length === PIN_LENGTH) {
        setTimeout(() => {
          if (isSetupMode) {
            handlePinSetup(newPin);
          } else {
            handlePinVerification(newPin);
          }
        }, 100);
      }
    }
  };

  const handlePinSetup = (enteredPin: string) => {
    if (!confirmPin) {
      setConfirmPin(enteredPin);
      setPin('');
    } else {
      if (enteredPin === confirmPin) {
        savePin(enteredPin);
        Alert.alert('Success', 'PIN created successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        shakePinInput();
        Alert.alert('Error', 'PINs do not match. Please try again.');
        setPin('');
        setConfirmPin('');
      }
    }
  };

  const handlePinVerification = async (enteredPin: string) => {
    try {
      const savedPin = await AsyncStorage.getItem('@et/user_pin');
      
      if (enteredPin === savedPin) {
        setAttempts(0);
        navigation.goBack();
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        shakePinInput();
        
        if (newAttempts >= MAX_ATTEMPTS) {
          await lockApp();
          Alert.alert('Too Many Attempts', 'App is locked for 30 seconds.');
        } else {
          Alert.alert('Incorrect PIN', `Attempts remaining: ${MAX_ATTEMPTS - newAttempts}`);
        }
        
        setPin('');
      }
    } catch (error) {
      console.error('Error verifying PIN:', error);
      Alert.alert('Error', 'Failed to verify PIN. Please try again.');
      setPin('');
    }
  };

  const savePin = async (pinToSave: string) => {
    try {
      await AsyncStorage.setItem('@et/user_pin', pinToSave);
      updateSettings({ biometricLock: true });
    } catch (error) {
      console.error('Error saving PIN:', error);
    }
  };

  const handleBackspace = () => {
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const renderPinDots = () => {
    return (
      <Animated.View style={[styles.pinContainer, { transform: [{ translateX: shakeAnimation }] }]}>
        {Array.from({ length: PIN_LENGTH }, (_, index) => (
            <View
              key={index}
              style={[
                styles.pinDot,
                { borderColor: theme.colors.borderLight },
                pin.length > index && [styles.pinDotFilled, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }],
              ]}
            />
        ))}
      </Animated.View>
    );
  };

  const renderNumberPad = () => {
    const numbers = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['', '0', 'backspace'],
    ];

    return (
      <View style={styles.numberPad}>
        {numbers.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.numberRow}>
            {row.map((item, colIndex) => {
              if (item === 'backspace') {
                return (
                  <TouchableOpacity
                    key={colIndex}
                    style={styles.numberButton}
                    onPress={handleBackspace}
                    disabled={isLocked}
                  >
                    <Lock size={24} color={theme.colors.text} />
                  </TouchableOpacity>
                );
              } else if (item === '') {
                return <View key={colIndex} style={styles.numberButton} />;
              } else {
                return (
                  <TouchableOpacity
                    key={colIndex}
                    style={styles.numberButton}
                    onPress={() => handlePinInput(item)}
                    disabled={isLocked}
                  >
                    <Text style={[styles.numberText, { color: theme.colors.text }]}>{item}</Text>
                  </TouchableOpacity>
                );
              }
            })}
          </View>
        ))}
      </View>
    );
  };

  if (isLocked) {
    return (
      <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
        <View style={globalStyles.emptyState}>
          <Lock size={64} color={theme.colors.error} style={globalStyles.emptyStateIcon} />
          <Text style={globalStyles.emptyStateTitle}>App Locked</Text>
          <Text style={globalStyles.emptyStateDescription}>
            Too many incorrect attempts
          </Text>
          <Text style={[globalStyles.textLarge, { color: theme.colors.error, marginTop: spacing.md }]}>
            Try again in {lockTime} seconds
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={globalStyles.screenContent}>
        <View style={[styles.headerContainer, { backgroundColor: theme.colors.background, borderBottomColor: theme.colors.borderLight }]}>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: theme.colors.surface }]}
            onPress={handleCancel} 
            disabled={isSetupMode}
            accessibilityRole="button"
            accessibilityLabel={isSetupMode ? 'Setup' : 'Cancel'}
          >
            <ChevronLeft size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
              {isSetupMode ? 'Setup PIN' : 'Enter PIN'}
            </Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.content}>
          <View style={styles.iconContainer}>
            {isSetupMode ? (
              <Fingerprint size={48} color={theme.colors.primary} />
            ) : (
              <Shield size={48} color={theme.colors.primary} />
            )}
          </View>

          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {isSetupMode 
              ? confirmPin 
                ? 'Confirm your PIN' 
                : 'Create a 4-digit PIN to secure your app'
              : 'Enter your PIN to continue'
            }
          </Text>

          {renderPinDots()}

          {renderNumberPad()}

          {!isSetupMode && (
            <TouchableOpacity style={styles.forgotPinButton}>
              <Text style={[styles.forgotPinText, { color: theme.colors.primary }]}>Forgot PIN?</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    ...shadows.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    ...shadows.sm,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: typography.bold,
  },
  headerSpacer: {
    width: 44,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconContainer: {
    marginBottom: spacing.xl,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 22,
    fontFamily: typography.regular,
  },
  pinContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl + spacing.lg,
  },
  pinDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    marginHorizontal: spacing.sm,
    backgroundColor: 'transparent',
  },
  pinDotFilled: {
  },
  numberPad: {
    width: '100%',
    maxWidth: 300,
  },
  numberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  numberButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
    elevation: 3,
  },
  numberText: {
    fontSize: 24,
    fontFamily: typography.bold,
  },
  forgotPinButton: {
    marginTop: spacing.xl,
    padding: spacing.sm,
  },
  forgotPinText: {
    fontSize: 14,
    textAlign: 'center',
    fontFamily: typography.medium,
  },
});
