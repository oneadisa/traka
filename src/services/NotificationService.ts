import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { getFCMToken } from '../config/firebase';
import { webSocketService } from './WebSocketService';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationData extends Record<string, unknown> {
  type: 'transaction' | 'payment' | 'budget_alert' | 'summary';
  transactionId?: string;
  amount?: number;
  currency?: string;
  merchant?: string;
  timestamp?: string;
  category?: string;
}

class NotificationService {
  private expoPushToken: string | null = null;
  private fcmToken: string | null = null;
  private isInitialized = false;

  constructor() {
    this.initializeNotifications();
    this.setupWebSocketListeners();
  }

  private async initializeNotifications() {
    try {
      // Request permissions
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.warn('⚠️ Notification permissions not granted');
        return;
      }

      // Check if running in Expo Go (limited notification support)
      const isExpoGo = __DEV__ && !Constants.appOwnership; // Expo Go detection
      if (isExpoGo) {
        console.warn('⚠️ Running in Expo Go - push notifications have limited functionality');
        console.warn('💡 For full notification support, use a development build');
      }

      // Get Expo push token
      try {
        const tokenResult = await Notifications.getExpoPushTokenAsync();
        this.expoPushToken = tokenResult.data;
        console.log('✅ Expo Push Token obtained successfully');
      } catch (error) {
        // In development builds without proper Firebase setup, create a mock token for testing
        console.warn('Could not get real Expo push token:', error instanceof Error ? error.message : String(error));
        console.log('🔧 Creating mock Expo push token for development testing');
        this.expoPushToken = `ExponentPushToken[mock-${Date.now()}]`;
      }

      // Get FCM token (may fail in development builds)
      try {
        this.fcmToken = await getFCMToken();
        if (this.fcmToken) {
          console.log('FCM Token obtained successfully');
        } else {
          console.warn('FCM Token not available (expected in development builds)');
        }
      } catch (error) {
        console.warn('Could not get FCM token (expected in development):', error instanceof Error ? error.message : String(error));
      }

      // Configure notification channels for Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('transactions', {
          name: 'Transaction Notifications',
          description: 'Notifications for new transactions and payments',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });

        await Notifications.setNotificationChannelAsync('budget_alerts', {
          name: 'Budget Alerts',
          description: 'Notifications for budget limits and spending alerts',
          importance: Notifications.AndroidImportance.DEFAULT,
        });

        await Notifications.setNotificationChannelAsync('payments', {
          name: 'Payment Notifications',
          description: 'Notifications for received payments',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });

        await Notifications.setNotificationChannelAsync('summaries', {
          name: 'Summary Notifications',
          description: 'Daily and weekly spending summaries',
          importance: Notifications.AndroidImportance.LOW,
        });
      }

      this.isInitialized = true;
      console.log('NotificationService initialized successfully');
    } catch (error) {
      console.error('Error initializing NotificationService:', error);
    }
  }

  private setupWebSocketListeners() {
    // Listen for new transactions from WebSocket
    // Add a small delay to ensure webSocketService is initialized
    setTimeout(() => {
      try {
        if (webSocketService && typeof webSocketService.addEventListener === 'function') {
          webSocketService.addEventListener('transaction_created', (data) => {
            console.log('🔔 WebSocket transaction received, triggering push notification:', data);
            // Transform server data to match our notification format
            const transactionData = {
              id: data.id,
              amount: data.amount,
              currency: data.currency === 'NGN' ? '₦' : data.currency,
              merchant: data.category || data.description || 'Transaction',
              timestamp: data.posted_at,
              category: data.category
            };
            this.sendTransactionNotification(transactionData);
          });

          // Also register device with server for push notifications
          this.registerDeviceWithServer();
        } else {
          console.warn('WebSocket service not available for notifications');
        }
      } catch (error) {
        console.error('Error setting up WebSocket listeners for notifications:', error);
      }
    }, 1000);
  }

  // Send notification for new transaction
  public async sendTransactionNotification(transactionData: any) {
    if (!this.isInitialized) {
      console.warn('NotificationService not initialized');
      return;
    }

    try {
      const { amount, currency = '₦', merchant, timestamp, category } = transactionData;
      
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '💳 New Transaction',
          body: `${currency}${amount?.toLocaleString()} at ${merchant || 'Unknown'}`,
          data: {
            type: 'transaction',
            transactionId: transactionData.id,
            amount,
            currency,
            merchant,
            timestamp,
            category
          } as NotificationData,
          sound: 'default',
        },
        trigger: null, // Send immediately
      });

      console.log('Transaction notification sent with ID:', notificationId);
    } catch (error) {
      console.error('Error sending transaction notification:', error);
    }
  }

  // Send payment received notification
  public async sendPaymentNotification(paymentData: any) {
    if (!this.isInitialized) {
      console.warn('NotificationService not initialized');
      return;
    }

    try {
      const { amount, currency = '₦', sender, timestamp } = paymentData;

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '✅ Payment Received',
          body: `${currency}${amount?.toLocaleString()} from ${sender}`,
          data: {
            type: 'payment',
            amount,
            currency,
            merchant: sender,
            timestamp
          } as NotificationData,
          sound: 'default',
        },
        trigger: null,
      });

      console.log('Payment notification sent with ID:', notificationId);
    } catch (error) {
      console.error('Error sending payment notification:', error);
    }
  }

  // Send budget alert notification
  public async sendBudgetAlert(budgetData: any) {
    if (!this.isInitialized) {
      console.warn('NotificationService not initialized');
      return;
    }

    try {
      const { category, spent, limit, percentage } = budgetData;

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⚠️ Budget Alert',
          body: `You've spent ${percentage}% of your ${category} budget (₦${spent?.toLocaleString()}/${limit?.toLocaleString()})`,
          data: {
            type: 'budget_alert',
            category,
            amount: spent,
            currency: '₦'
          } as NotificationData,
          sound: 'default',
        },
        trigger: null,
      });

      console.log('Budget alert notification sent with ID:', notificationId);
    } catch (error) {
      console.error('Error sending budget alert:', error);
    }
  }

  // Send daily summary notification
  public async sendDailySummary(summaryData: any) {
    if (!this.isInitialized) {
      console.warn('NotificationService not initialized');
      return;
    }

    try {
      const { totalSpent, transactionCount, topCategory } = summaryData;

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📊 Daily Summary',
          body: `You spent ₦${totalSpent?.toLocaleString()} in ${transactionCount} transactions. Top category: ${topCategory}`,
          data: {
            type: 'summary',
            amount: totalSpent,
            currency: '₦'
          } as NotificationData,
          sound: 'default',
        },
        trigger: {
          type: 'calendar',
          hour: 20,
          minute: 0,
          repeats: true,
        } as Notifications.CalendarTriggerInput, // Send at 8 PM daily
      });

      console.log('Daily summary notification scheduled with ID:', notificationId);
    } catch (error) {
      console.error('Error scheduling daily summary:', error);
    }
  }

  // Send weekly summary notification
  public async sendWeeklySummary(summaryData: any) {
    if (!this.isInitialized) {
      console.warn('NotificationService not initialized');
      return;
    }

    try {
      const { totalSpent, transactionCount, topCategory, weekStart, weekEnd } = summaryData;

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📈 Weekly Summary',
          body: `This week: ₦${totalSpent?.toLocaleString()} in ${transactionCount} transactions. Top category: ${topCategory}`,
          data: {
            type: 'summary',
            amount: totalSpent,
            currency: '₦'
          } as NotificationData,
          sound: 'default',
        },
        trigger: null, // Send immediately
      });

      console.log('Weekly summary notification sent with ID:', notificationId);
    } catch (error) {
      console.error('Error sending weekly summary:', error);
    }
  }

  // Send test notification
  public async sendTestNotification() {
    if (!this.isInitialized) {
      console.warn('NotificationService not initialized');
      return;
    }

    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔔 Test Notification',
          body: 'Your expense tracker notifications are working!',
          data: {
            type: 'test'
          },
          sound: 'default',
        },
        trigger: null,
      });

      console.log('Test notification sent with ID:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('Error sending test notification:', error);
      return null;
    }
  }

  // Get notification tokens for server registration
  public getTokens() {
    return {
      expoPushToken: this.expoPushToken,
      fcmToken: this.fcmToken
    };
  }

  // Handle notification responses (when user taps notification)
  public setupNotificationResponseHandler(callback: (response: Notifications.NotificationResponse) => void) {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }

  // Handle notifications when app is in foreground
  public setupNotificationReceivedHandler(callback: (notification: Notifications.Notification) => void) {
    return Notifications.addNotificationReceivedListener(callback);
  }

  // Clear all scheduled notifications
  public async clearAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('All scheduled notifications cleared');
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }

  // Get pending notifications
  public async getPendingNotifications() {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      return notifications;
    } catch (error) {
      console.error('Error getting pending notifications:', error);
      return [];
    }
  }

  // Register device with server for push notifications
  private async registerDeviceWithServer() {
    try {
      // Only register if we have at least one token
      if (!this.expoPushToken && !this.fcmToken) {
        console.warn('⚠️ No push tokens available for server registration (expected in development)');
        return;
      }

      const serverUrl = webSocketService.getWebSocketURL().replace('ws://', 'http://').replace('wss://', 'https://');
      
      const registrationData = {
        userId: 'demo_user', // In production, use actual user ID
        expoPushToken: this.expoPushToken || undefined,
        fcmToken: this.fcmToken || undefined,
      };

      console.log('📱 Attempting device registration with server:', {
        userId: registrationData.userId,
        hasExpoToken: !!this.expoPushToken,
        hasFcmToken: !!this.fcmToken
      });
      
      const response = await fetch(`${serverUrl}/register-device`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Device registered with server for push notifications:', result);
      } else {
        const errorText = await response.text();
        console.warn('⚠️ Failed to register device with server:', response.status, errorText);
      }
    } catch (error) {
      console.warn('⚠️ Could not register device with server (server may not be running):', error instanceof Error ? error.message : String(error));
    }
  }

  // Test server push notification
  public async testServerNotification() {
    try {
      const serverUrl = webSocketService.getWebSocketURL().replace('ws://', 'http://').replace('wss://', 'https://');
      
      const response = await fetch(`${serverUrl}/test-notification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: 'demo_user',
        }),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Server push notification test:', result);
        return true;
      } else {
        console.warn('⚠️ Server push notification test failed:', response.status);
        return false;
      }
    } catch (error) {
      console.warn('⚠️ Could not test server push notification:', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Check if service is initialized
  public isServiceInitialized(): boolean {
    return this.isInitialized;
  }

  // Reinitialize the service
  public async reinitialize() {
    this.isInitialized = false;
    await this.initializeNotifications();
  }
}

export const notificationService = new NotificationService();
export default notificationService;
