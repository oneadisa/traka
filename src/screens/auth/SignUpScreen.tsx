import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { useStore } from '../../store';
import { useToast } from '../../contexts/ToastContext';
import { Mail, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react-native';
import { colors, typography, spacing, borderRadius, shadows, globalStyles } from '../../styles/globalStyles';

type SignUpScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'SignUp'>;

interface Props {
  navigation: SignUpScreenNavigationProp;
}

export default function SignUpScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { signUp, signInWithGoogle, error, clearError } = useStore();
  const { showSuccess, showError, showInfo } = useToast();

  const validateForm = () => {
    if (!email.trim()) {
      showError('Please enter your email');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      showError('Please enter a valid email address');
      return false;
    }

    if (!password) {
      showError('Please enter a password');
      return false;
    }

    if (password.length < 6) {
      showError('Password must be at least 6 characters');
      return false;
    }

    if (password !== confirmPassword) {
      showError('Passwords do not match');
      return false;
    }

    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    clearError();

    try {
      const success = await signUp(email.trim(), password);
      if (success) {
        showSuccess('Account created successfully!');
        // Navigation will be handled by the navigation component based on auth state
      } else {
        showError(error || 'Sign up failed');
      }
    } catch (err) {
      showError('An error occurred during sign up');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    clearError();

    try {
      const success = await signInWithGoogle();
      if (success) {
        showInfo('Data stored locally, not synced.');
        // Navigation will be handled by the navigation component based on auth state
      } else {
        showError(error || 'Google sign in failed');
      }
    } catch (err) {
      showError('An error occurred during Google sign in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = () => {
    navigation.navigate('SignIn');
  };

  const getPasswordStrength = () => {
    if (password.length === 0) return { strength: 0, text: '' };
    if (password.length < 6) return { strength: 1, text: 'Weak' };
    if (password.length < 8) return { strength: 2, text: 'Fair' };
    if (password.length >= 8) return { strength: 3, text: 'Strong' };
    return { strength: 0, text: '' };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Sign up to get started</Text>
          </View>

          <View style={styles.form}>
            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputWrapper}>
                <Mail size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel="Email address"
                  accessibilityHint="Enter your email address"
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputWrapper}>
                <Lock size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  accessibilityLabel="Password"
                  accessibilityHint="Enter your password"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                  accessibilityRole="button"
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#666" />
                  ) : (
                    <Eye size={20} color="#666" />
                  )}
                </TouchableOpacity>
              </View>
              
              {/* Password Strength Indicator - Always reserve space */}
              <View style={styles.passwordStrengthContainer}>
                <View style={styles.passwordStrengthBar}>
                  <View 
                    style={[
                      styles.passwordStrengthFill,
                      { 
                        width: password.length > 0 ? `${(passwordStrength.strength / 3) * 100}%` : '0%',
                        backgroundColor: password.length > 0 ? (
                          passwordStrength.strength === 1 ? colors.error : 
                          passwordStrength.strength === 2 ? colors.warning : colors.success
                        ) : 'transparent'
                      }
                    ]} 
                  />
                </View>
                <Text style={[
                  styles.passwordStrengthText,
                  { 
                    color: password.length > 0 ? (
                      passwordStrength.strength === 1 ? colors.error : 
                      passwordStrength.strength === 2 ? colors.warning : colors.success
                    ) : 'transparent',
                    opacity: password.length > 0 ? 1 : 0
                  }
                ]}>
                  {password.length > 0 ? passwordStrength.text : 'Weak'}
                </Text>
              </View>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.inputWrapper}>
                <Lock size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm your password"
                  placeholderTextColor="#999"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  accessibilityLabel="Confirm password"
                  accessibilityHint="Confirm your password"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  accessibilityLabel={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  accessibilityRole="button"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color="#666" />
                  ) : (
                    <Eye size={20} color="#666" />
                  )}
                </TouchableOpacity>
              </View>
              
              {/* Password Match Indicator - Always reserve space */}
              <View style={styles.passwordMatchContainer}>
                <CheckCircle 
                  size={16} 
                  color={confirmPassword.length > 0 ? (
                    password === confirmPassword ? colors.success : colors.error
                  ) : 'transparent'} 
                />
                <Text style={[
                  styles.passwordMatchText,
                  { 
                    color: confirmPassword.length > 0 ? (
                      password === confirmPassword ? colors.success : colors.error
                    ) : 'transparent',
                    opacity: confirmPassword.length > 0 ? 1 : 0
                  }
                ]}>
                  {confirmPassword.length > 0 ? (
                    password === confirmPassword ? 'Passwords match' : 'Passwords do not match'
                  ) : 'Passwords match'}
                </Text>
              </View>
            </View>

            {/* Sign Up Button */}
            <TouchableOpacity
              style={[styles.signUpButton, isLoading && styles.buttonDisabled]}
              onPress={handleSignUp}
              disabled={isLoading}
              accessibilityLabel="Sign up"
              accessibilityRole="button"
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.signUpButtonText}>Create Account</Text>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Google Sign In Button */}
            <TouchableOpacity
              style={[styles.googleButton, isLoading && styles.buttonDisabled]}
              onPress={handleGoogleSignIn}
              disabled={isLoading}
              accessibilityLabel="Sign in with Google"
              accessibilityRole="button"
            >
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </TouchableOpacity>

            {/* Sign In Link */}
            <View style={styles.signInContainer}>
              <Text style={styles.signInText}>Already have an account? </Text>
              <TouchableOpacity
                onPress={handleSignIn}
                accessibilityLabel="Sign in"
                accessibilityRole="button"
              >
                <Text style={styles.signInLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing['2xl'],
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing['4xl'],
  },
  title: {
    fontSize: typography['4xl'],
    fontFamily: typography.bold,
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.base,
    color: colors.textSecondary,
    textAlign: 'center',
    fontFamily: typography.regular,
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing['2xl'],
    ...shadows.lg,
  },
  inputContainer: {
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: typography.base,
    fontFamily: typography.medium,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surfaceElevated,
    minHeight: 48,
  },
  inputIcon: {
    marginLeft: spacing.lg,
    marginRight: spacing.md,
  },
  input: {
    flex: 1,
    fontSize: typography.base,
    color: colors.text,
    paddingVertical: spacing.md,
    paddingRight: spacing.md,
    fontFamily: typography.regular,
  },
  eyeIcon: {
    padding: spacing.md,
    marginRight: spacing.sm,
  },
  passwordStrengthContainer: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 20, // Reserve minimum height to prevent layout shift
  },
  passwordStrengthBar: {
    flex: 1,
    height: 4,
    backgroundColor: colors.borderLight,
    borderRadius: 2,
    marginRight: spacing.sm,
  },
  passwordStrengthFill: {
    height: '100%',
    borderRadius: 2,
  },
  passwordStrengthText: {
    fontSize: typography.xs,
    fontFamily: typography.medium,
    lineHeight: 16, // Fixed line height to prevent layout shift
  },
  passwordMatchContainer: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 20, // Reserve minimum height to prevent layout shift
  },
  passwordMatchText: {
    fontSize: typography.xs,
    fontFamily: typography.medium,
    marginLeft: spacing.xs,
    lineHeight: 16, // Fixed line height to prevent layout shift
  },
  signUpButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing['2xl'],
    minHeight: 48,
    justifyContent: 'center',
    ...shadows.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  signUpButtonText: {
    fontSize: typography.base,
    fontFamily: typography.medium,
    color: colors.textInverse,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing['2xl'],
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderLight,
  },
  dividerText: {
    marginHorizontal: spacing.lg,
    fontSize: typography.sm,
    color: colors.textMuted,
    fontFamily: typography.medium,
  },
  googleButton: {
    backgroundColor: '#DB4437', // Google Red
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    borderWidth: 0,
    marginBottom: spacing['2xl'],
    minHeight: 48,
    justifyContent: 'center',
    ...shadows.sm,
  },
  googleButtonText: {
    fontSize: typography.base,
    fontFamily: typography.medium,
    color: '#FFFFFF', // White text
  },
  signInContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signInText: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    fontFamily: typography.regular,
  },
  signInLink: {
    fontSize: typography.sm,
    color: colors.primary,
    fontFamily: typography.medium,
  },
});