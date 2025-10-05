import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Alert,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../navigation';
import { colors, typography, spacing, borderRadius, shadows, globalStyles } from '../styles/globalStyles';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'> & {
  onComplete: () => void;
};


export default function OnboardingScreen({ onComplete }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  
  const continueButtonRef = useRef<View>(null);


  const handleContinue = async () => {
    try {
      setIsLoading(true);
      
      // Set onboarding as seen
      await AsyncStorage.setItem('@et/seenOnboarding', 'true');
      
      // Analytics event
      console.log('Analytics: onboarding_completed', {
        timestamp: new Date().toISOString(),
      });
      
      // Complete onboarding
      onComplete();
    } catch (error) {
      console.error('Error completing onboarding:', error);
      Alert.alert('Error', 'Failed to save settings. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Traka Logo */}
          <View style={styles.logoContainer}>
            <Image 
              source={require('../../assets/traka-high-resolution-logo.png')} 
              style={styles.logoImage}
              accessibilityLabel="Traka Logo"
              resizeMode="contain"
            />
          </View>

          {/* Intro Text */}
          <Text style={styles.title} accessibilityRole="header">
            Welcome to Traka
          </Text>
          
          <View style={styles.bulletContainer}>
            <Text style={styles.bulletPoint} accessibilityLabel="Feature 1">
              Track your daily expenses with ease
            </Text>
            {/* <Text style={styles.bulletPoint} accessibilityLabel="Feature 2">
              • Get insights into your spending patterns
            </Text> */}
          </View>



          {/* Continue Button */}
          <TouchableOpacity
            ref={continueButtonRef}
            style={[styles.button, styles.continueButton]}
            onPress={handleContinue}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel="Continue to app"
            accessibilityHint="Completes setup and enters the main app"
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Setting up...' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing['4xl'],
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#2d5a3d',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 130,
    ...shadows.md,
  },
  logoImage: {
    width: 80,
    height: 80,
  },
  logoText: {
    fontSize: typography['4xl'],
    fontFamily: typography.bold,
    color: colors.textInverse,
  },
  title: {
    fontSize: typography['3xl'],
    fontFamily: typography.bold,
    color: colors.text,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  bulletContainer: {
    marginBottom: spacing['4xl'],
    alignItems: 'flex-start',
  },
  bulletPoint: {
    fontSize: typography.base,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    lineHeight: 24,
    fontFamily: typography.regular,
  },
  section: {
    width: '100%',
    marginBottom: spacing['3xl'],
  },
  sectionTitle: {
    fontSize: typography.lg,
    fontFamily: typography.bold,
    color: colors.text,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    ...shadows.md,
  },
  continueButton: {
    backgroundColor: colors.success,
    marginTop: 120,
  },
  buttonText: {
    color: colors.textInverse,
    fontSize: typography.base,
    fontFamily: typography.medium,
  },
});
