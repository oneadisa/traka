import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { notificationService } from '../services/NotificationService';

interface NotificationTesterProps {
  userId?: string;
}

export const NotificationTester: React.FC<NotificationTesterProps> = ({ userId = 'demo_user' }) => {
  const [isLoading, setIsLoading] = useState(false);

  const sendTestNotification = async () => {
    setIsLoading(true);
    try {
      const notificationId = await notificationService.sendTestNotification();
      if (notificationId) {
        Alert.alert('Success', 'Test notification sent!');
      } else {
        Alert.alert('Error', 'Failed to send notification');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to send notification');
      console.error('Test notification error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendTransactionNotification = async () => {
    setIsLoading(true);
    try {
      await notificationService.sendTransactionNotification({
        id: 'test_txn_' + Date.now(),
        amount: 2500,
        currency: '₦',
        merchant: 'Shoprite',
        timestamp: new Date().toISOString(),
        category: 'Food'
      });
      Alert.alert('Success', 'Transaction notification sent!');
    } catch (error) {
      Alert.alert('Error', 'Failed to send transaction notification');
      console.error('Transaction notification error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendPaymentNotification = async () => {
    setIsLoading(true);
    try {
      await notificationService.sendPaymentNotification({
        amount: 15000,
        currency: '₦',
        sender: 'John Doe',
        timestamp: new Date().toISOString()
      });
      Alert.alert('Success', 'Payment notification sent!');
    } catch (error) {
      Alert.alert('Error', 'Failed to send payment notification');
      console.error('Payment notification error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendBudgetAlert = async () => {
    setIsLoading(true);
    try {
      await notificationService.sendBudgetAlert({
        category: 'Food',
        spent: 8000,
        limit: 10000,
        percentage: 80
      });
      Alert.alert('Success', 'Budget alert sent!');
    } catch (error) {
      Alert.alert('Error', 'Failed to send budget alert');
      console.error('Budget alert error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const testServerNotification = async () => {
    setIsLoading(true);
    try {
      const success = await notificationService.testServerNotification();
      if (success) {
        Alert.alert('Success', 'Server push notification test sent!');
      } else {
        Alert.alert('Error', 'Server push notification test failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to test server push notification');
      console.error('Server push notification test error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTokens = () => {
    const tokens = notificationService.getTokens();
    Alert.alert(
      'Device Tokens',
      `Expo: ${tokens.expoPushToken ? 'Available' : 'Not available'}\nFCM: ${tokens.fcmToken ? 'Available' : 'Not available'}`,
      [
        { text: 'Copy Expo Token', onPress: () => {
          if (tokens.expoPushToken) {
            // In a real app, you'd copy to clipboard
            console.log('Expo Token:', tokens.expoPushToken);
            Alert.alert('Copied', 'Expo token logged to console');
          }
        }},
        { text: 'OK' }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
          Notification Tester
        </Text>
        <Text style={styles.subtitle}>
          Test different notification types
        </Text>

        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={sendTestNotification}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Sending...' : '🔔 Send Test Notification'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={sendTransactionNotification}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Sending...' : '💳 Send Transaction Notification'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.accentButton]}
          onPress={sendPaymentNotification}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Sending...' : '✅ Send Payment Notification'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.warningButton]}
          onPress={sendBudgetAlert}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Sending...' : '⚠️ Send Budget Alert'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.serverButton]}
          onPress={testServerNotification}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Testing...' : '🚀 Test Server Push Notification'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.outlineButton}
          onPress={getTokens}
          disabled={isLoading}
        >
          <Text style={styles.outlineButtonText}>
            📱 View Device Tokens
          </Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            • Local notifications test the app's notification system{'\n'}
            • Server push notification tests the full integration{'\n'}
            • Real transactions from server will trigger automatic notifications
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    color: '#CCCCCC',
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  secondaryButton: {
    backgroundColor: '#FF9500',
  },
  accentButton: {
    backgroundColor: '#34C759',
  },
  warningButton: {
    backgroundColor: '#FF3B30',
  },
  serverButton: {
    backgroundColor: '#8E44AD',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  outlineButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    borderWidth: 2,
    borderColor: '#007AFF',
    backgroundColor: 'transparent',
  },
  outlineButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  infoCard: {
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    backgroundColor: '#1C1C1E',
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 20,
    color: '#CCCCCC',
  },
});

export default NotificationTester;
