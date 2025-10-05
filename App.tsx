import 'react-native-get-random-values';
import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator, AppState, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useFonts } from 'expo-font';
import { SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { useStore, initializeWebSocket, setToastFunctions } from './src/store';
import Navigation from './src/navigation';
import AuthModal from './src/screens/modals/AuthModal';
import { ToastProvider, useToast } from './src/contexts/ToastContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { globalStyles, colors } from './src/styles/globalStyles';
import { notificationService } from './src/services/NotificationService';

// Custom StatusBar component that responds to theme
function ThemedStatusBar() {
  const { isDark } = useTheme();
  
  return <StatusBar style={isDark ? "light" : "dark"} />;
}

// WebSocket initializer component that has access to toast context
function WebSocketInitializer() {
  const { showSuccess, showError, showInfo } = useToast();
  
  useEffect(() => {
    // Pass toast functions to the store
    setToastFunctions({ showSuccess, showError, showInfo });
    
    // Initialize WebSocket
    initializeWebSocket();
  }, [showSuccess, showError, showInfo]);
  
  return null; // This component doesn't render anything
}

// Simple auth component for app-level authentication
function SimpleAuthModal({ onSuccess }: { onSuccess: () => void }) {
  const [pin, setPin] = useState('');
  const [attempts, setAttempts] = useState(0);
  const PIN_LENGTH = 4;
  const MAX_ATTEMPTS = 3;

  const handlePinInput = async (digit: string) => {
    if (pin.length < PIN_LENGTH) {
      const newPin = pin + digit;
      setPin(newPin);
      
      if (newPin.length === PIN_LENGTH) {
        try {
          const savedPin = await AsyncStorage.getItem('@et/user_pin');
          if (newPin === savedPin) {
            setAttempts(0);
            onSuccess();
          } else {
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);
            setPin('');
            if (newAttempts >= MAX_ATTEMPTS) {
              // Could implement lockout here
            }
          }
        } catch (error) {
          console.error('Error verifying PIN:', error);
          setPin('');
        }
      }
    }
  };

  const handleBackspace = () => {
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
    }
  };

  return (
    <View style={styles.simpleAuthContainer}>
      <View style={styles.simpleAuthContent}>
        <Text style={styles.simpleAuthTitle}>Enter PIN</Text>
        <View style={styles.simplePinContainer}>
          {Array.from({ length: PIN_LENGTH }, (_, index) => (
            <View
              key={index}
              style={[
                styles.simplePinDot,
                pin.length > index && styles.simplePinDotFilled,
              ]}
            />
          ))}
        </View>
        <View style={styles.simpleNumberPad}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'backspace'].map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.simpleNumberButton}
              onPress={() => item === 'backspace' ? handleBackspace() : item !== '' ? handlePinInput(item) : null}
            >
              {item === 'backspace' ? (
                <Text style={styles.simpleNumberText}>⌫</Text>
              ) : (
                <Text style={styles.simpleNumberText}>{item}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

export default function App(): React.JSX.Element {
  const [isLoading, setIsLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [appState, setAppState] = useState(AppState.currentState);
  const [deepLinkAction, setDeepLinkAction] = useState<string | null>(null);
  const { loadFromStorage, settings } = useStore();

  // Load Space Grotesk fonts
  const [fontsLoaded] = useFonts({
    'SpaceGrotesk-Regular': SpaceGrotesk_400Regular,
    'SpaceGrotesk-Medium': SpaceGrotesk_500Medium,
    'SpaceGrotesk-Bold': SpaceGrotesk_700Bold,
  });

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await loadFromStorage();
        await checkAuthStatus();
        setupNotificationHandlers();
        setupNotificationService();
        
        // WebSocket will be initialized by WebSocketInitializer component
        
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to initialize app:', error);
        setIsLoading(false);
      }
    };

    initializeApp();
  }, [loadFromStorage]);

  // Setup notification service
  const setupNotificationService = () => {
    // Setup notification response handler (when user taps notification)
    const responseListener = notificationService.setupNotificationResponseHandler((response) => {
      const data = response.notification.request.content.data;
      
      // Navigate based on notification type
      // Note: In a real implementation, you'd use your navigation system
      console.log('Notification tapped:', data);
      
      switch (data?.type) {
        case 'transaction':
          // Navigate to transaction details or expenses screen
          console.log('Navigate to transaction:', data.transactionId);
          break;
        case 'payment':
          // Navigate to home screen
          console.log('Navigate to home');
          break;
        case 'budget_alert':
          // Navigate to stats screen
          console.log('Navigate to stats');
          break;
        case 'summary':
          // Navigate to stats screen
          console.log('Navigate to stats');
          break;
        case 'test':
          // Just show the app, no specific navigation
          console.log('Test notification tapped');
          break;
      }
    });

    // Register device tokens with server (you'll need to implement this)
    const tokens = notificationService.getTokens();
    if (tokens.expoPushToken || tokens.fcmToken) {
      registerDeviceTokens(tokens);
    }

    return () => {
      responseListener.remove();
    };
  };

  // Register device tokens with your server
  const registerDeviceTokens = async (tokens: { expoPushToken: string | null; fcmToken: string | null }) => {
    try {
      // TODO: Implement server-side registration
      console.log('Device tokens for server registration:', tokens);
      
      // Example: Send tokens to your server
      // await fetch('YOUR_SERVER_URL/register-device', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     expoPushToken: tokens.expoPushToken,
      //     fcmToken: tokens.fcmToken,
      //     userId: 'current_user_id' // Get from your auth system
      //   })
      // });
    } catch (error) {
      console.error('Error registering device tokens:', error);
    }
  };

  // Optional feature: Setup notification handlers for deep linking
  const setupNotificationHandlers = () => {
    // Handle notifications when app is in foreground
    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      const { data } = notification.request.content;
      if (data?.action === 'add_expense') {
        setDeepLinkAction('add_expense');
      }
    });

    // Handle notification taps when app is in background (legacy)
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      const { data } = response.notification.request.content;
      if (data?.action === 'add_expense') {
        setDeepLinkAction('add_expense');
      }
    });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  };

  useEffect(() => {
    const handleAppStateChange = (nextAppState: any) => {
      if (appState.match(/inactive|background/) && nextAppState === 'active') {
        // App has come to the foreground
        checkAuthStatus();
      }
      setAppState(nextAppState);
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [appState]);

  // Optional feature: Handle deep link actions when they're triggered
  useEffect(() => {
    if (deepLinkAction && !needsAuth) {
      handleDeepLinkAction(deepLinkAction);
    }
  }, [deepLinkAction, needsAuth]);

  const checkAuthStatus = async () => {
    try {
      if (settings.biometricLock) {
        const pinExists = await AsyncStorage.getItem('@et/user_pin');
        if (pinExists) {
          setNeedsAuth(true);
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    }
  };

  const handleAuthSuccess = () => {
    setNeedsAuth(false);
  };

  // Optional feature: Handle deep link actions
  const handleDeepLinkAction = (action: string) => {
    setDeepLinkAction(null);
    // In a real implementation, this would navigate to the appropriate screen
    // For now, we'll just show an alert to demonstrate the functionality
    if (action === 'add_expense') {
      Alert.alert('Deep Link', 'Add Expense screen would open here!', [
        { text: 'OK' }
      ]);
    }
  };

  if (isLoading || !fontsLoaded) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ThemeProvider>
            <SafeAreaView style={styles.container}>
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2c3e50" />
                <Text style={styles.loadingText}>
                  {!fontsLoaded ? 'Loading fonts...' : 'Loading Traka...'}
                </Text>
              </View>
              <ThemedStatusBar />
            </SafeAreaView>
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  // Optional feature: Show auth overlay when needed
  if (needsAuth) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ThemeProvider>
            <ToastProvider>
              <WebSocketInitializer />
              <View style={styles.authOverlay}>
                <Navigation />
                <View style={styles.authModal}>
                  <SimpleAuthModal onSuccess={handleAuthSuccess} />
                </View>
              </View>
              <ThemedStatusBar />
            </ToastProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ToastProvider>
            <WebSocketInitializer />
            <Navigation />
            <ThemedStatusBar />
          </ToastProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 20,
    color: '#7f8c8d',
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: '#95a5a6',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#7f8c8d',
    marginTop: 16,
  },
  stats: {
    fontSize: 14,
    color: '#95a5a6',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  authOverlay: {
    flex: 1,
    position: 'relative',
  },
  authModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  simpleAuthContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    minWidth: 300,
  },
  simpleAuthContent: {
    alignItems: 'center',
  },
  simpleAuthTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 30,
  },
  simplePinContainer: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  simplePinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#bdc3c7',
    marginHorizontal: 8,
    backgroundColor: 'transparent',
  },
  simplePinDotFilled: {
    backgroundColor: '#3498db',
    borderColor: '#3498db',
  },
  simpleNumberPad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: 200,
  },
  simpleNumberButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  simpleNumberText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
});
