import { typography, colors, spacing, borderRadius, shadows } from '../styles/globalStyles';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useStore } from '../store';
import { useToast } from '../contexts/ToastContext';

interface ReminderSetupScreenProps {
  navigation: any;
}

export default function ReminderSetupScreen({ navigation }: ReminderSetupScreenProps) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState(new Date());
  const [reminderMessage, setReminderMessage] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { 
    settings, 
    updateReminderSettings, 
    testNotification, 
    isLoading: storeLoading 
  } = useStore();
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    // Load current settings
    setIsEnabled(settings.reminderEnabled);
    setReminderMessage(settings.reminderMessage || 'Don\'t forget to log your expenses today!');
    
    if (settings.reminderTime) {
      const [hours, minutes] = settings.reminderTime.split(':').map(Number);
      const time = new Date();
      time.setHours(hours, minutes, 0, 0);
      setReminderTime(time);
    }
  }, [settings]);

  const handleToggleReminder = async (enabled: boolean) => {
    setIsLoading(true);
    try {
      const success = await updateReminderSettings({ enabled });
      if (success) {
        setIsEnabled(enabled);
        showSuccess(
          enabled ? 'Daily reminders enabled' : 'Daily reminders disabled'
        );
      } else {
        showError('Failed to update reminder settings');
      }
    } catch (error) {
      showError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTimeChange = async (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    
    if (selectedTime) {
      const timeString = `${selectedTime.getHours().toString().padStart(2, '0')}:${selectedTime.getMinutes().toString().padStart(2, '0')}`;
      
      setIsLoading(true);
      try {
        const success = await updateReminderSettings({ time: timeString });
        if (success) {
          setReminderTime(selectedTime);
          showSuccess('Reminder time updated');
        } else {
          showError('Failed to update reminder time');
        }
      } catch (error) {
        showError('An unexpected error occurred');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleMessageChange = async (message: string) => {
    setReminderMessage(message);
    
    // Debounce the update
    setTimeout(async () => {
      try {
        await updateReminderSettings({ message });
      } catch (error) {
        console.error('Failed to update reminder message:', error);
      }
    }, 500);
  };

  const handleTestNotification = async () => {
    try {
      await testNotification();
      showSuccess('Test notification sent!');
    } catch (error) {
      showError('Failed to send test notification');
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const loading = isLoading || storeLoading;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Reminder Settings</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Enable/Disable Toggle */}
          <View style={styles.settingCard}>
            <View style={styles.settingHeader}>
              <View style={styles.settingIcon}>
                <Ionicons name="notifications" size={24} color={colors.primary} />
              </View>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Daily Reminders</Text>
                <Text style={styles.settingDescription}>
                  Get reminded to log your expenses
                </Text>
              </View>
              <Switch
                value={isEnabled}
                onValueChange={handleToggleReminder}
                disabled={loading}
                trackColor={{ false: colors.borderLight, true: colors.primary }}
                thumbColor={colors.surface}
                accessibilityLabel="Enable daily reminders"
                accessibilityRole="switch"
              />
            </View>
          </View>

          {/* Time Picker */}
          {isEnabled && (
            <View style={styles.settingCard}>
              <TouchableOpacity
                style={styles.timePickerButton}
                onPress={() => setShowTimePicker(true)}
                disabled={loading}
                accessibilityLabel={`Set reminder time: ${formatTime(reminderTime)}`}
                accessibilityRole="button"
              >
                <View style={styles.settingIcon}>
                  <Ionicons name="time" size={24} color={colors.primary} />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Reminder Time</Text>
                  <Text style={styles.timeText}>{formatTime(reminderTime)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
              </TouchableOpacity>
            </View>
          )}

          {/* Message Input */}
          {isEnabled && (
            <View style={styles.settingCard}>
              <View style={styles.settingHeader}>
                <View style={styles.settingIcon}>
                  <Ionicons name="chatbubble" size={24} color={colors.primary} />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Reminder Message</Text>
                  <Text style={styles.settingDescription}>
                    Customize your reminder text
                  </Text>
                </View>
              </View>
              <View style={styles.messageInputContainer}>
                <TextInput
                  style={styles.messageInput}
                  value={reminderMessage}
                  onChangeText={handleMessageChange}
                  placeholder="Enter your reminder message..."
                  placeholderTextColor="#999"
                  multiline
                  maxLength={100}
                  accessibilityLabel="Reminder message"
                  accessibilityHint="Enter the text that will appear in your daily reminder notification"
                />
                <Text style={styles.characterCount}>
                  {reminderMessage.length}/100
                </Text>
              </View>
            </View>
          )}

          {/* Preview */}
          {isEnabled && (
            <View style={styles.settingCard}>
              <View style={styles.settingHeader}>
                <View style={styles.settingIcon}>
                  <Ionicons name="eye" size={24} color={colors.primary} />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Preview</Text>
                  <Text style={styles.settingDescription}>
                    How your notification will look
                  </Text>
                </View>
              </View>
              <View style={styles.previewContainer}>
                <View style={styles.notificationPreview}>
                  <View style={styles.notificationHeader}>
                    <Ionicons name="notifications" size={16} color={colors.primary} />
                    <Text style={styles.notificationTitle}>Traka Reminder</Text>
                    <Text style={styles.notificationTime}>{formatTime(reminderTime)}</Text>
                  </View>
                  <Text style={styles.notificationBody}>{reminderMessage}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Test Button */}
          {isEnabled && (
            <View style={styles.settingCard}>
              <TouchableOpacity
                style={[styles.testButton, loading && styles.testButtonDisabled]}
                onPress={handleTestNotification}
                disabled={loading}
                accessibilityLabel="Send test notification"
                accessibilityRole="button"
              >
                {loading ? (
                  <ActivityIndicator color={colors.primary} size="small" />
                ) : (
                  <Ionicons name="send" size={20} color={colors.primary} />
                )}
                <Text style={styles.testButtonText}>Send Test Notification</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color={colors.primary} />
            <Text style={styles.infoText}>
              Notifications will open the app and take you directly to the add expense screen.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Time Picker Modal */}
      {showTimePicker && (
        <DateTimePicker
          value={reminderTime}
          mode="time"
          is24Hour={true}
          display="default"
          onChange={handleTimeChange}
        />
      )}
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
    padding: spacing['2xl'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing['2xl'],
  },
  backButton: {
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  title: {
    fontSize: typography.xl,
    fontFamily: typography.bold,
    color: colors.text,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  settingCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing['2xl'],
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: typography.base,
    fontFamily: typography.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  settingDescription: {
    fontSize: typography.sm,
    color: colors.textSecondary,
  },
  timePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  timeText: {
    fontSize: typography.lg,
    fontFamily: typography.medium,
    color: colors.primary,
  },
  messageInputContainer: {
    marginTop: spacing.sm,
  },
  messageInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    fontSize: typography.base,
    color: colors.text,
    backgroundColor: colors.background,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: typography.xs,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  previewContainer: {
    marginTop: spacing.sm,
  },
  notificationPreview: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  notificationTitle: {
    fontSize: typography.sm,
    fontFamily: typography.bold,
    color: colors.text,
    marginLeft: spacing.sm,
    flex: 1,
  },
  notificationTime: {
    fontSize: typography.xs,
    color: colors.textSecondary,
  },
  notificationBody: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing['2xl'],
    minHeight: 44,
  },
  testButtonDisabled: {
    opacity: 0.5,
  },
  testButtonText: {
    fontSize: typography.base,
    fontFamily: typography.bold,
    color: colors.primary,
    marginLeft: spacing.sm,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  infoText: {
    fontSize: typography.sm,
    color: colors.primary,
    marginLeft: spacing.md,
    flex: 1,
    lineHeight: 20,
  },
});
