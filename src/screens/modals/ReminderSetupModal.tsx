import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AlertTriangle, Bell, Clock, Play, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Notifications from 'expo-notifications';
import { MainStackParamList } from '../../navigation';
import { useStore } from '../../store';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../../styles/globalStyles';
import { useTheme } from '../../contexts/ThemeContext';

type Props = NativeStackScreenProps<MainStackParamList, 'ReminderSetup'>;

// Optional feature: Enhanced reminder setup with expo-notifications
export default function ReminderSetupModal({ navigation }: Props) {
  const { settings, updateSettings, trackEvent } = useStore();
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const [reminderEnabled, setReminderEnabled] = useState(settings.reminderEnabled);
  const [reminderTime, setReminderTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    // Initialize time from settings if available
    if (settings.reminderTime) {
      const [hours, minutes] = settings.reminderTime.split(':');
      const date = new Date();
      date.setHours(parseInt(hours), parseInt(minutes));
      setReminderTime(date);
    }

    // Check notification permissions
    checkNotificationPermissions();
  }, []);

  const checkNotificationPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setPermissionGranted(status === 'granted');
  };

  const requestNotificationPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    setPermissionGranted(status === 'granted');
    
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please enable notifications in your device settings to use reminders.',
        [{ text: 'OK' }]
      );
    }
  };

  const scheduleNotifications = async () => {
    if (!permissionGranted) {
      await requestNotificationPermissions();
      return;
    }

    // Cancel existing notifications
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!reminderEnabled) return;

    // Schedule daily notification
    const trigger = {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR as const,
      hour: reminderTime.getHours(),
      minute: reminderTime.getMinutes(),
      repeats: true,
    };

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "📊 Expense Reminder",
        body: "Don't forget to log your expenses for today!",
        data: { 
          type: 'expense_reminder',
          action: 'add_expense' // For deep linking
        },
      },
      trigger,
    });

    trackEvent('reminder_scheduled', { 
      enabled: reminderEnabled, 
      time: `${reminderTime.getHours()}:${reminderTime.getMinutes()}` 
    });
  };

  const testNotification = async () => {
    if (!permissionGranted) {
      await requestNotificationPermissions();
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "📊 Test Reminder",
        body: "This is a test notification for your expense reminder!",
        data: { type: 'test' },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL as const, seconds: 2 },
    });

    Alert.alert('Test Notification', 'A test notification will appear in 2 seconds!');
  };

  const handleSave = async () => {
    const timeString = `${reminderTime.getHours().toString().padStart(2, '0')}:${reminderTime.getMinutes().toString().padStart(2, '0')}`;
    
    updateSettings({
      reminderEnabled,
      reminderTime: reminderEnabled ? timeString : undefined,
    });

    await scheduleNotifications();
    navigation.goBack();
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setReminderTime(selectedTime);
    }
  };

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={globalStyles.screenContent}>
        <View style={[styles.headerContainer, { backgroundColor: theme.colors.background, borderBottomColor: theme.colors.borderLight }]}>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: theme.colors.surface }]}
            onPress={handleCancel}
            accessibilityRole="button"
            accessibilityLabel="Cancel"
          >
            <ChevronLeft size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Setup Reminders</Text>
          </View>
          <TouchableOpacity 
            style={[styles.saveButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleSave}
            accessibilityRole="button"
            accessibilityLabel="Save"
          >
            <CheckCircle size={20} color={theme.colors.white} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Permission Status */}
          {!permissionGranted && (
            <View style={globalStyles.sectionContainer}>
              <View style={styles.warningHeader}>
                <AlertTriangle size={20} color={theme.colors.warning} />
                <Text style={[styles.warningTitle, { color: theme.colors.warning }]}>Notification Permission Required</Text>
              </View>
              <Text style={globalStyles.textSmall}>
                To use reminders, please enable notifications for this app.
              </Text>
              <TouchableOpacity 
                style={globalStyles.buttonPrimary}
                onPress={requestNotificationPermissions}
                accessibilityRole="button"
                accessibilityLabel="Enable notifications"
              >
                <Text style={globalStyles.buttonText}>Enable Notifications</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Enable Reminders */}
          <View style={globalStyles.sectionContainer}>
            <View style={globalStyles.listItemExpense}>
              <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.primary + '20' }]}>
                <Bell size={20} color={theme.colors.primary} />
              </View>
              <View style={globalStyles.listItemContent}>
                <Text style={globalStyles.listItemTitle}>Enable Daily Reminders</Text>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={setReminderEnabled}
                trackColor={{ false: theme.colors.borderLight, true: theme.colors.primary }}
                thumbColor={reminderEnabled ? theme.colors.white : theme.colors.textTertiary}
                disabled={!permissionGranted}
              />
            </View>
          </View>

          {reminderEnabled && permissionGranted && (
            <>
              {/* Time Selection */}
              <View style={globalStyles.sectionContainer}>
                <Text style={globalStyles.sectionTitleNew}>Reminder Time</Text>
                <TouchableOpacity 
                  style={globalStyles.listItemExpense}
                  onPress={() => setShowTimePicker(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Select reminder time"
                >
                  <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.primary + '20' }]}>
                    <Clock size={20} color={theme.colors.primary} />
                  </View>
                  <View style={globalStyles.listItemContent}>
                    <Text style={globalStyles.listItemTitle}>Time</Text>
                    <Text style={globalStyles.listItemSubtitle}>
                      {reminderTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                  <ChevronRight size={20} color={theme.colors.textSecondary} />
                </TouchableOpacity>

                {showTimePicker && (
                  <DateTimePicker
                    value={reminderTime}
                    mode="time"
                    is24Hour={true}
                    display="default"
                    onChange={handleTimeChange}
                  />
                )}
              </View>

              {/* Message Preview */}
              <View style={globalStyles.sectionContainer}>
                <Text style={globalStyles.sectionTitleNew}>Preview</Text>
                <View style={globalStyles.cardPrimary}>
                  <View style={[styles.notificationPreview, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                    <View style={styles.notificationHeader}>
                      <Bell size={16} color={theme.colors.primary} />
                      <Text style={[styles.notificationTitle, { color: theme.colors.text }]}>📊 Expense Reminder</Text>
                    </View>
                    <Text style={[styles.notificationBody, { color: theme.colors.textSecondary }]}>
                      Don't forget to log your expenses for today!
                    </Text>
                  </View>
                </View>
              </View>

              {/* Test Notification */}
              <View style={globalStyles.sectionContainer}>
                <TouchableOpacity 
                  style={globalStyles.buttonSecondary}
                  onPress={testNotification}
                  accessibilityRole="button"
                  accessibilityLabel="Send test notification"
                >
                  <Play size={20} color={theme.colors.primary} />
                  <Text style={[globalStyles.buttonText, { color: theme.colors.primary }]}>Send Test Notification</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Benefits */}
          <View style={globalStyles.sectionContainer}>
            <Text style={globalStyles.sectionTitleNew}>Benefits</Text>
            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color={theme.colors.success} />
                <Text style={[styles.benefitText, { color: theme.colors.text }]}>Stay consistent with expense tracking</Text>
              </View>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color={theme.colors.success} />
                <Text style={[styles.benefitText, { color: theme.colors.text }]}>Never miss recording important purchases</Text>
              </View>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color={theme.colors.success} />
                <Text style={[styles.benefitText, { color: theme.colors.text }]}>Build better financial habits</Text>
              </View>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color={theme.colors.success} />
                <Text style={[styles.benefitText, { color: theme.colors.text }]}>Get accurate spending insights</Text>
              </View>
            </View>
          </View>
        </ScrollView>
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
  saveButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  content: {
    flex: 1,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  warningTitle: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginLeft: spacing.xs,
  },
  notificationPreview: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  notificationTitle: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginLeft: spacing.xs,
  },
  notificationBody: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: typography.regular,
  },
  benefitsList: {
    marginTop: spacing.sm,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  benefitText: {
    fontSize: 14,
    marginLeft: spacing.xs,
    flex: 1,
    fontFamily: typography.regular,
  },
});
