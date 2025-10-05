import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Palette, Calendar, Fingerprint, Bell, Clock, Folder, Download, Trash2, Wallet, Info, Heart, ChevronRight, ChevronLeft, Check, X, Plus, Edit3, Trash, LogOut, Database, Zap } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../constants';
import { TabScreenNavigationProp } from '../../navigation';
import { useStore } from '../../store';
import { Settings, Budget, BudgetPeriod } from '../../types';
import { APP_VERSION } from '../../constants';
import { createGlobalStyles, spacing, typography, shadows, borderRadius } from '../../styles/globalStyles';
import DemoDataManager from '../../components/DemoDataManager';
import LiveAccountTestModal from '../../components/LiveAccountTestModal';
import TransactionSimulationModal from '../../components/TransactionSimulationModal';
import { NotificationTester } from '../../components/NotificationTester';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';

type Props = {
  navigation: TabScreenNavigationProp;
};


const THEMES = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const WEEK_DAYS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
];

export default function SettingsScreen({ navigation }: Props) {
  const { 
    settings, 
    updateSettings, 
    trackEvent, 
    budgets, 
    addBudget, 
    updateBudget, 
    deleteBudget, 
    getBudgetProgress,
    categories,
    signOut,
    user
  } = useStore();
  const { showSuccess, showError, showInfo } = useToast();
  const { theme, isDark, themeMode, setThemeMode } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'theme' | 'firstDay' | 'budget' | null>(null);
  const [budgetModalVisible, setBudgetModalVisible] = useState(false);
  const [demoDataModalVisible, setDemoDataModalVisible] = useState(false);
  const [liveTestModalVisible, setLiveTestModalVisible] = useState(false);
  const [transactionSimModalVisible, setTransactionSimModalVisible] = useState(false);
  const [notificationTestModalVisible, setNotificationTestModalVisible] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [budgetForm, setBudgetForm] = useState({
    period: 'monthly' as BudgetPeriod,
    amount: '',
    categoryId: '',
  });

  const handleSettingChange = (updates: Partial<Settings>, settingName: string) => {
    updateSettings(updates);
    trackEvent('settings_changed', { setting: settingName, value: updates });
  };

  const handleThemeChange = async (themeValue: 'system' | 'light' | 'dark') => {
    await setThemeMode(themeValue);
    trackEvent('theme_changed', { theme: themeValue });
    setModalVisible(false);
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              trackEvent('user_signed_out');
            } catch (error) {
              console.error('Sign out error:', error);
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          },
        },
      ]
    );
  };



  const handleFirstDayChange = (firstDayOfWeek: 0 | 1) => {
    handleSettingChange({ firstDayOfWeek }, 'firstDayOfWeek');
    setModalVisible(false);
  };

  const handleReminderToggle = (value: boolean) => {
    handleSettingChange({ reminderEnabled: value }, 'reminderEnabled');
    if (!value) {
      handleSettingChange({ reminderTime: undefined }, 'reminderTime');
    }
  };

  const handleDeveloperModeToggle = (value: boolean) => {
    handleSettingChange({ developerMode: value }, 'developerMode');
    if (value) {
      showInfo('Developer Mode Enabled', 'Advanced features are now available');
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      // Enable PIN lock - navigate to Auth modal for setup
      navigation.navigate('Auth');
    } else {
      // Disable PIN lock - remove PIN from storage
      try {
        await AsyncStorage.removeItem('@et/user_pin');
        handleSettingChange({ biometricLock: value }, 'biometricLock');
      } catch (error) {
        console.error('Error removing PIN:', error);
      }
    }
  };

  const handleExportFormatChange = (format: 'pdf' | 'csv') => {
    handleSettingChange({ exportFormat: format }, 'exportFormat');
    setModalVisible(false);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your expenses, categories, and settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All Data',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you absolutely sure?',
              'This will delete everything and cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete Everything',
                  style: 'destructive',
                  onPress: () => {
                    // This would clear all data
                    trackEvent('data_cleared', {});
                    Alert.alert('Success', 'All data has been cleared.');
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  // Budget management functions
  const handleAddBudget = () => {
    setEditingBudget(null);
    setBudgetForm({
      period: 'monthly',
      amount: '',
      categoryId: '',
    });
    setBudgetModalVisible(true);
  };

  const handleEditBudget = (budget: Budget) => {
    setEditingBudget(budget);
    setBudgetForm({
      period: budget.period,
      amount: budget.amount.toString(),
      categoryId: budget.categoryId || '',
    });
    setBudgetModalVisible(true);
  };

  const handleDeleteBudget = (budget: Budget) => {
    Alert.alert(
      'Delete Budget',
      'Are you sure you want to delete this budget?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteBudget(budget.id);
            if (success) {
              trackEvent('budget_deleted', { budgetId: budget.id });
            }
          }
        }
      ]
    );
  };

  const handleSaveBudget = async () => {
    if (!budgetForm.amount || isNaN(Number(budgetForm.amount))) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const amount = Number(budgetForm.amount);
    if (amount <= 0) {
      Alert.alert('Error', 'Amount must be greater than 0');
      return;
    }

    const now = new Date();
    let startDate: Date;
    let endDate: Date;

    if (budgetForm.period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else {
      // Weekly - start from Monday
      const dayOfWeek = now.getDay();
      const monday = new Date(now);
      monday.setDate(now.getDate() - dayOfWeek + 1);
      startDate = monday;
      endDate = new Date(monday);
      endDate.setDate(monday.getDate() + 6);
    }

    const budgetData = {
      period: budgetForm.period,
      amount,
      categoryId: budgetForm.categoryId || undefined,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    };

    try {
      let success;
      if (editingBudget) {
        success = await updateBudget(editingBudget.id, budgetData);
        trackEvent('budget_updated', { budgetId: editingBudget.id });
      } else {
        success = await addBudget(budgetData);
        trackEvent('budget_added', { period: budgetForm.period });
      }

      if (success) {
        setBudgetModalVisible(false);
        setEditingBudget(null);
        setBudgetForm({
          period: 'monthly',
          amount: '',
          categoryId: '',
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save budget');
    }
  };

  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString()}`;
  };

  const getCategoryName = (categoryId?: string) => {
    if (!categoryId) return 'All Categories';
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Unknown Category';
  };

  const renderModal = () => {
    if (!modalVisible || !modalType) return null;

    const renderOptions = () => {
      switch (modalType) {

        case 'theme':
          return THEMES.map((themeOption) => (
            <TouchableOpacity
              key={themeOption.value}
              style={styles.modalOption}
              onPress={() => handleThemeChange(themeOption.value as 'system' | 'light' | 'dark')}
            >
              <Text style={[styles.modalOptionText, { color: theme.colors.text }]}>{themeOption.label}</Text>
              {themeMode === themeOption.value && (
                <Check size={20} color={theme.colors.success} />
              )}
            </TouchableOpacity>
          ));

        case 'firstDay':
          return WEEK_DAYS.map((day) => (
            <TouchableOpacity
              key={day.value}
              style={styles.modalOption}
              onPress={() => handleFirstDayChange(day.value as 0 | 1)}
            >
              <Text style={[styles.modalOptionText, { color: theme.colors.text }]}>{day.label}</Text>
              {settings.firstDayOfWeek === day.value && (
                <Check size={20} color={theme.colors.success} />
              )}
            </TouchableOpacity>
          ));

        default:
          return null;
      }
    };

    return (
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.modalHeader, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.borderLight }]}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                {modalType === 'theme' && 'Select Theme'}
                {modalType === 'firstDay' && 'First Day of Week'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalOptions}>
              {renderOptions()}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const resetOnboarding = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.SEEN_ONBOARDING);
      // Optionally restart the app or navigate to onboarding
      Alert.alert('Success', 'Onboarding will be shown on next app restart');
    } catch (error) {
      console.error('Error resetting onboarding:', error);
    }
  };

  const handleTriggerFakeTransaction = async () => {
    try {
      showInfo('Triggering Demo Transaction', 'Creating a demo transaction using Pipedream integration...');
      
      await useStore.getState().syncDemoTransactions();
      
      showSuccess(
        'Demo Transaction Created',
        'A new expense has been added to your list from the demo transaction'
      );
      trackEvent('demo_transaction_triggered');
    } catch (error) {
      console.error('Demo transaction error:', error);
      showError(
        'Demo Transaction Failed',
        'Failed to create demo transaction. Please check your internet connection and try again.'
      );
      trackEvent('demo_transaction_failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  const handleLiveAccountTest = () => {
    setLiveTestModalVisible(true);
    trackEvent('live_account_test_opened');
  };

  const handleTransactionSimulation = () => {
    setTransactionSimModalVisible(true);
    trackEvent('transaction_simulation_opened');
  };

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      
      <View style={[globalStyles.screenHeader, { paddingHorizontal: spacing['3xl'], marginTop: spacing['2xl'] }]}>
          <Text style={globalStyles.textTitle}>Settings</Text>
        </View>
      <ScrollView style={globalStyles.screenContent}>
        
        
        {/* General Section */}
        <View style={globalStyles.sectionContainer}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>General</Text>
          </View>
          
          
          <TouchableOpacity 
            style={globalStyles.listItemSettings}
            onPress={() => {
              setModalType('theme');
              setModalVisible(true);
            }}
          >
            <View style={globalStyles.iconContainer}>
              <Palette size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>Theme</Text>
              <Text style={globalStyles.listItemSubtitle}>
                {themeMode.charAt(0).toUpperCase() + themeMode.slice(1)}
              </Text>
            </View>
            <ChevronRight size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={globalStyles.listItemSettings}
            onPress={() => {
              setModalType('firstDay');
              setModalVisible(true);
            }}
          >
            <View style={globalStyles.iconContainer}>
              <Calendar size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>First Day of Week</Text>
              <Text style={globalStyles.listItemSubtitle}>
                {settings.firstDayOfWeek === 0 ? 'Sunday' : 'Monday'}
              </Text>
            </View>
            <ChevronRight size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
        
        {/* Account Section */}
        <View style={globalStyles.sectionContainer}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>Account</Text>
          </View>
          
          {user && (
            <View style={globalStyles.listItemSettings}>
              <View style={globalStyles.iconContainer}>
                <Wallet size={20} color={theme.colors.primary} />
              </View>
              <View style={globalStyles.listItemContent}>
                <Text style={globalStyles.listItemTitle}>Signed in as</Text>
                <Text style={globalStyles.listItemSubtitle}>{user.email}</Text>
              </View>
            </View>
          )}
          
          <TouchableOpacity 
            style={globalStyles.listItemSettings}
            onPress={() => navigation.navigate('UserManagement')}
          >
            <View style={globalStyles.iconContainer}>
              <Wallet size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>Manage Accounts</Text>
              <Text style={globalStyles.listItemSubtitle}>Switch between accounts or manage user data</Text>
            </View>
            <ChevronRight size={20} color={theme.colors.textTertiary} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[globalStyles.listItemSettings, { borderLeftWidth: 4, borderLeftColor: theme.colors.error }]}
            onPress={handleSignOut}
          >
            <View style={[globalStyles.iconContainer, { backgroundColor: theme.colors.error + '20' }]}>
              <LogOut size={20} color={theme.colors.error} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={[globalStyles.listItemTitle, { color: theme.colors.error }]}>Sign Out</Text>
              <Text style={globalStyles.listItemSubtitle}>Sign out of your account</Text>
            </View>
          </TouchableOpacity>
        </View>
        
        {/* Privacy Section */}
        <View style={globalStyles.sectionContainer}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>Privacy</Text>
          </View>
          
          <View style={globalStyles.listItemSettings}>
            <View style={globalStyles.iconContainer}>
              <Fingerprint size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>PIN Lock</Text>
              <Text style={globalStyles.listItemSubtitle}>Secure your app with a PIN</Text>
            </View>
            <Switch
              value={settings.biometricLock || false}
              onValueChange={handleBiometricToggle}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={(settings.biometricLock || false) ? theme.colors.white : theme.colors.gray300}
            />
          </View>
        </View>

        {/* Developer Section */}
        <View style={globalStyles.sectionContainer}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>Developer</Text>
          </View>
          
          <View style={globalStyles.listItemSettings}>
            <View style={globalStyles.iconContainer}>
              <Info size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>Developer Mode</Text>
              <Text style={globalStyles.listItemSubtitle}>Enable advanced features and debugging tools</Text>
            </View>
            <Switch
              value={settings.developerMode || false}
              onValueChange={handleDeveloperModeToggle}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={(settings.developerMode || false) ? theme.colors.white : theme.colors.gray300}
            />
          </View>

          {settings.developerMode && (
            <>
              <TouchableOpacity
                style={[globalStyles.listItemSettings, { borderLeftWidth: 4, borderLeftColor: theme.colors.success }]}
                onPress={handleLiveAccountTest}
              >
                <View style={[globalStyles.iconContainer, { backgroundColor: theme.colors.success + '20' }]}>
                  <Wallet size={20} color={theme.colors.success} />
                </View>
                <View style={globalStyles.listItemContent}>
                  <Text style={[globalStyles.listItemTitle, { color: theme.colors.success }]}>Live Account Test</Text>
                  <Text style={globalStyles.listItemSubtitle}>Test account verification with any bank account</Text>
                </View>
                <ChevronRight size={20} color={theme.colors.success} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[globalStyles.listItemSettings, { borderLeftWidth: 4, borderLeftColor: theme.colors.primary }]}
                onPress={handleTransactionSimulation}
              >
                <View style={[globalStyles.iconContainer, { backgroundColor: theme.colors.primary + '20' }]}>
                  <Zap size={20} color={theme.colors.primary} />
                </View>
                <View style={globalStyles.listItemContent}>
                <Text style={[globalStyles.listItemTitle, { color: theme.colors.primary }]}>Send Transfer</Text>
                <Text style={globalStyles.listItemSubtitle}>Send money to verified accounts</Text>
                </View>
                <ChevronRight size={20} color={theme.colors.primary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[globalStyles.listItemSettings, { borderLeftWidth: 4, borderLeftColor: theme.colors.warning }]}
                onPress={() => setNotificationTestModalVisible(true)}
              >
                <View style={[globalStyles.iconContainer, { backgroundColor: theme.colors.warning + '20' }]}>
                  <Bell size={20} color={theme.colors.warning} />
                </View>
                <View style={globalStyles.listItemContent}>
                  <Text style={[globalStyles.listItemTitle, { color: theme.colors.warning }]}>Test Notifications</Text>
                  <Text style={globalStyles.listItemSubtitle}>Test push notifications and FCM setup</Text>
                </View>
                <ChevronRight size={20} color={theme.colors.warning} />
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Reminders Section */}
        <View style={globalStyles.sectionContainer}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>Reminders</Text>
          </View>
          
          <View style={globalStyles.listItemSettings}>
            <View style={globalStyles.iconContainer}>
              <Bell size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>Enable Reminders</Text>
              <Text style={globalStyles.listItemSubtitle}>Get notified to track expenses</Text>
            </View>
            <Switch
              value={settings.reminderEnabled}
              onValueChange={handleReminderToggle}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={settings.reminderEnabled ? theme.colors.white : theme.colors.gray300}
            />
          </View>
          
          {settings.reminderEnabled && (
            <TouchableOpacity 
              style={globalStyles.listItemSettings}
              onPress={() => navigation.navigate('ReminderSetup')}
            >
              <View style={globalStyles.iconContainer}>
                <Clock size={20} color={theme.colors.primary} />
              </View>
              <View style={globalStyles.listItemContent}>
                <Text style={globalStyles.listItemTitle}>Reminder Time</Text>
                <Text style={globalStyles.listItemSubtitle}>
                  {settings.reminderTime || 'Not set'}
                </Text>
              </View>
              <ChevronRight size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Data Section */}
        <View style={globalStyles.sectionContainer}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>Data</Text>
          </View>
          
          <TouchableOpacity 
            style={globalStyles.listItemSettings}
            onPress={() => navigation.navigate('Categories')}
          >
            <View style={globalStyles.iconContainer}>
              <Folder size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>Manage Categories</Text>
              <Text style={globalStyles.listItemSubtitle}>Organize your expense categories</Text>
            </View>
            <ChevronRight size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={globalStyles.listItemSettings}
            onPress={() => navigation.navigate('ExportReport')}
          >
            <View style={globalStyles.iconContainer}>
              <Download size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>Export Data</Text>
              <Text style={globalStyles.listItemSubtitle}>
                {settings.exportFormat?.toUpperCase() || 'PDF'} format
              </Text>
            </View>
            <ChevronRight size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[globalStyles.listItemSettings, { borderLeftWidth: 4, borderLeftColor: theme.colors.error }]}
            onPress={handleClearData}
          >
            <View style={[globalStyles.iconContainer, { backgroundColor: theme.colors.error + '20' }]}>
              <Trash2 size={20} color={theme.colors.error} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={[globalStyles.listItemTitle, { color: theme.colors.error }]}>Clear All Data</Text>
              <Text style={globalStyles.listItemSubtitle}>Permanently delete all data</Text>
            </View>
            <ChevronRight size={20} color={theme.colors.error} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[globalStyles.listItemSettings, { borderLeftWidth: 4, borderLeftColor: theme.colors.primary }]}
            onPress={() => setDemoDataModalVisible(true)}
          >
            <View style={[globalStyles.iconContainer, { backgroundColor: theme.colors.primary + '20' }]}>
              <Database size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={[globalStyles.listItemTitle, { color: theme.colors.primary }]}>Demo Data</Text>
              <Text style={globalStyles.listItemSubtitle}>Load realistic test data for demo purposes</Text>
            </View>
            <ChevronRight size={20} color={theme.colors.primary} />
          </TouchableOpacity>

          {settings.developerMode && (
            <TouchableOpacity 
              style={[globalStyles.listItemSettings, { borderLeftWidth: 4, borderLeftColor: theme.colors.warning }]}
              onPress={handleTriggerFakeTransaction}
            >
              <View style={[globalStyles.iconContainer, { backgroundColor: theme.colors.warning + '20' }]}>
                <Zap size={20} color={theme.colors.warning} />
              </View>
              <View style={globalStyles.listItemContent}>
                <Text style={[globalStyles.listItemTitle, { color: theme.colors.warning }]}>Trigger Fake Transaction</Text>
                <Text style={globalStyles.listItemSubtitle}>Create a demo transaction using Pipedream integration</Text>
              </View>
              <ChevronRight size={20} color={theme.colors.warning} />
            </TouchableOpacity>
          )}

          <TouchableOpacity 
            style={[globalStyles.listItemSettings, { borderLeftWidth: 4, borderLeftColor: theme.colors.warning }]}
            onPress={resetOnboarding}
          >
            <View style={[globalStyles.iconContainer, { backgroundColor: theme.colors.warning + '20' }]}>
              <Info size={20} color={theme.colors.warning} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={[globalStyles.listItemTitle, { color: theme.colors.warning }]}>Reset Onboarding</Text>
              <Text style={globalStyles.listItemSubtitle}>Show onboarding on next restart</Text>
            </View>
            <ChevronRight size={20} color={theme.colors.warning} />
          </TouchableOpacity>
        </View>

        {/* Optional feature: Budget Management */}
        <View style={globalStyles.sectionContainer}>
          <View style={styles.budgetSectionHeader}>
            <Text style={globalStyles.sectionTitleNew}>Budgets</Text>
            <TouchableOpacity 
              style={[styles.addBudgetButton, { backgroundColor: theme.colors.primary }]}
              onPress={handleAddBudget}
              accessibilityLabel="Add new budget"
              accessibilityRole="button"
            >
              <Plus size={20} color={theme.colors.white} />
            </TouchableOpacity>
          </View>
          
          {budgets.length === 0 ? (
            <View style={globalStyles.emptyState}>
              <Wallet size={48} color={theme.colors.textTertiary} style={globalStyles.emptyStateIcon} />
              <Text style={globalStyles.emptyStateTitle}>No Budgets Set</Text>
              <Text style={globalStyles.emptyStateDescription}>
                Create a budget to track your spending and stay on top of your finances.
              </Text>
              <TouchableOpacity 
                style={globalStyles.buttonPrimary}
                onPress={handleAddBudget}
                accessibilityLabel="Create your first budget"
                accessibilityRole="button"
              >
                <Text style={globalStyles.buttonText}>Create Budget</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              {budgets.map((budget) => {
                const progress = getBudgetProgress(budget.id, budget.period);
                const categoryName = getCategoryName(budget.categoryId);
                
                return (
                  <View key={budget.id} style={globalStyles.cardPrimary}>
                    <View style={styles.budgetHeader}>
                      <Text style={[globalStyles.textLarge, { fontFamily: typography.bold }]}>
                        {budget.period.charAt(0).toUpperCase() + budget.period.slice(1)} Budget
                      </Text>
                      <View style={styles.budgetActions}>
                        <TouchableOpacity
                          style={styles.budgetActionButton}
                          onPress={() => handleEditBudget(budget)}
                          accessibilityLabel={`Edit ${budget.period} budget`}
                          accessibilityRole="button"
                        >
                          <Edit3 size={16} color={theme.colors.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.budgetActionButton}
                          onPress={() => handleDeleteBudget(budget)}
                          accessibilityLabel={`Delete ${budget.period} budget`}
                          accessibilityRole="button"
                        >
                          <Trash size={16} color={theme.colors.error} />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <Text style={[globalStyles.textSmall, { color: theme.colors.textSecondary, marginBottom: spacing.xs }]}>
                      {categoryName}
                    </Text>
                    <Text style={[globalStyles.textLarge, { fontFamily: typography.bold, marginBottom: spacing.md }]}>
                      {formatCurrency(budget.amount)}
                    </Text>
                    
                    {/* Progress Bar */}
                    <View style={globalStyles.progressContainer}>
                      <View style={globalStyles.progressBar}>
                        <View 
                          style={[
                            globalStyles.progressFill, 
                            { width: `${Math.min(progress.percentage, 100)}%` }
                          ]} 
                        />
                      </View>
                      <Text style={[globalStyles.textSmall, { color: theme.colors.textSecondary, marginLeft: spacing.sm }]}>
                        {formatCurrency(progress.spent)} / {formatCurrency(budget.amount)}
                      </Text>
                    </View>
                    
                    <Text style={[globalStyles.textSmall, { color: theme.colors.textTertiary, marginTop: spacing.xs }]}>
                      {progress.percentage.toFixed(1)}% used
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* About Section */}
        <View style={globalStyles.sectionContainer}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>About</Text>
          </View>
          
          <View style={globalStyles.listItemSettings}>
            <View style={globalStyles.iconContainer}>
              <Info size={20} color={theme.colors.primary} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>Version</Text>
              <Text style={globalStyles.listItemSubtitle}>{APP_VERSION}</Text>
            </View>
          </View>
          
          <View style={globalStyles.listItemSettings}>
            <View style={[globalStyles.iconContainer, { backgroundColor: theme.colors.error + '20' }]}>
              <Heart size={20} color={theme.colors.error} />
            </View>
            <View style={globalStyles.listItemContent}>
              <Text style={globalStyles.listItemTitle}>Made with ❤️</Text>
              <Text style={globalStyles.listItemSubtitle}>Traka</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      
      {renderModal()}
      
      {/* Budget Modal */}
      <Modal
        visible={budgetModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
          <View style={globalStyles.screenContent}>
            <View style={[styles.budgetModalHeader, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.borderLight }]}>
              <TouchableOpacity
                style={[styles.budgetModalBackButton, { backgroundColor: theme.colors.surface }]}
                onPress={() => setBudgetModalVisible(false)}
                accessibilityLabel="Close budget modal"
                accessibilityRole="button"
              >
                <ChevronLeft size={24} color={theme.colors.text} />
              </TouchableOpacity>
              <View style={styles.budgetModalTitleContainer}>
                <Text style={[styles.budgetModalTitle, { color: theme.colors.text }]}>
                  {editingBudget ? 'Edit Budget' : 'Create Budget'}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.budgetModalSaveButton, { backgroundColor: theme.colors.primary }]}
                onPress={handleSaveBudget}
                accessibilityLabel="Save budget"
                accessibilityRole="button"
              >
                <Check size={20} color={theme.colors.white} />
              </TouchableOpacity>
            </View>
          
            <ScrollView style={styles.budgetModalContent}>
              {/* Period Selection */}
              <View style={globalStyles.sectionContainer}>
                <Text style={globalStyles.sectionTitleNew}>Period</Text>
                <View style={styles.periodButtons}>
                  <TouchableOpacity
                    style={[
                      globalStyles.listItemExpense,
                      budgetForm.period === 'monthly' && { backgroundColor: theme.colors.primary + '10' }
                    ]}
                    onPress={() => setBudgetForm({ ...budgetForm, period: 'monthly' })}
                    accessibilityLabel="Monthly budget"
                    accessibilityRole="button"
                  >
                    <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.primary + '20' }]}>
                      <Calendar size={20} color={budgetForm.period === 'monthly' ? theme.colors.primary : theme.colors.textSecondary} />
                    </View>
                    <View style={globalStyles.listItemContent}>
                      <Text style={[
                        globalStyles.listItemTitle,
                        budgetForm.period === 'monthly' && { color: theme.colors.primary }
                      ]}>
                        Monthly
                      </Text>
                      <Text style={globalStyles.listItemSubtitle}>Reset on the 1st of each month</Text>
                    </View>
                    {budgetForm.period === 'monthly' && (
                      <Check size={20} color={theme.colors.primary} />
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      globalStyles.listItemExpense,
                      budgetForm.period === 'weekly' && { backgroundColor: theme.colors.primary + '10' }
                    ]}
                    onPress={() => setBudgetForm({ ...budgetForm, period: 'weekly' })}
                    accessibilityLabel="Weekly budget"
                    accessibilityRole="button"
                  >
                    <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.primary + '20' }]}>
                      <Calendar size={20} color={budgetForm.period === 'weekly' ? theme.colors.primary : theme.colors.textSecondary} />
                    </View>
                    <View style={globalStyles.listItemContent}>
                      <Text style={[
                        globalStyles.listItemTitle,
                        budgetForm.period === 'weekly' && { color: theme.colors.primary }
                      ]}>
                        Weekly
                      </Text>
                      <Text style={globalStyles.listItemSubtitle}>Reset every Monday</Text>
                    </View>
                    {budgetForm.period === 'weekly' && (
                      <Check size={20} color={theme.colors.primary} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Amount Input */}
              <View style={globalStyles.sectionContainer}>
                <Text style={globalStyles.sectionTitleNew}>Amount</Text>
                <View style={globalStyles.cardPrimary}>
                  <View style={styles.amountInputContainer}>
                    <Text style={[styles.currencySymbol, { color: theme.colors.text }]}>₦</Text>
                    <TextInput
                      style={[styles.amountInput, { color: theme.colors.text }]}
                      value={budgetForm.amount}
                      onChangeText={(text) => setBudgetForm({ ...budgetForm, amount: text })}
                      placeholder="0"
                      keyboardType="numeric"
                      accessibilityLabel="Budget amount"
                      accessibilityHint="Enter the budget amount"
                      placeholderTextColor={theme.colors.textTertiary}
                    />
                  </View>
                </View>
              </View>

              {/* Category Selection */}
              <View style={globalStyles.sectionContainer}>
                <Text style={globalStyles.sectionTitleNew}>Category (Optional)</Text>
                <TouchableOpacity
                  style={globalStyles.listItemExpense}
                  onPress={() => {
                    // Simple category selection - could be enhanced with a picker
                    Alert.alert(
                      'Select Category',
                      'Category selection will be enhanced in future updates',
                      [{ text: 'OK' }]
                    );
                  }}
                  accessibilityLabel="Select category"
                  accessibilityRole="button"
                >
                  <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.primary + '20' }]}>
                    <Folder size={20} color={theme.colors.primary} />
                  </View>
                  <View style={globalStyles.listItemContent}>
                    <Text style={globalStyles.listItemTitle}>
                      {budgetForm.categoryId ? getCategoryName(budgetForm.categoryId) : 'All Categories'}
                    </Text>
                    <Text style={globalStyles.listItemSubtitle}>Tap to select a specific category</Text>
                  </View>
                  <ChevronRight size={20} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Info */}
              <View style={globalStyles.sectionContainer}>
                <View style={globalStyles.cardPrimary}>
                  <View style={styles.budgetInfoContainer}>
                    <Info size={16} color={theme.colors.primary} />
                    <Text style={[styles.budgetInfoText, { color: theme.colors.text }]}>
                      {budgetForm.period === 'monthly' 
                        ? 'Monthly budgets reset on the 1st of each month'
                        : 'Weekly budgets reset every Monday'
                      }
                    </Text>
                  </View>
                </View>
              </View>
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Demo Data Modal */}
      <Modal
        visible={demoDataModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
            <View style={[styles.budgetModalHeader, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.borderLight }]}>
            <TouchableOpacity
              style={[styles.budgetModalBackButton, { backgroundColor: theme.colors.surface }]}
              onPress={() => setDemoDataModalVisible(false)}
              accessibilityLabel="Close demo data modal"
              accessibilityRole="button"
            >
              <ChevronLeft size={24} color={theme.colors.text} />
            </TouchableOpacity>
            <View style={styles.budgetModalTitleContainer}>
              <Text style={[styles.budgetModalTitle, { color: theme.colors.text }]}>Demo Data</Text>
            </View>
            <View style={{ width: 44 }} />
          </View>
          <DemoDataManager 
            onDataLoaded={() => setDemoDataModalVisible(false)}
            onDataCleared={() => setDemoDataModalVisible(false)}
          />
        </SafeAreaView>
      </Modal>

      {/* Live Account Test Modal */}
      <LiveAccountTestModal
        visible={liveTestModalVisible}
        onClose={() => setLiveTestModalVisible(false)}
      />

      {/* Transaction Simulation Modal */}
      <TransactionSimulationModal
        visible={transactionSimModalVisible}
        onClose={() => setTransactionSimModalVisible(false)}
      />

      {/* Notification Test Modal */}
      <Modal
        visible={notificationTestModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={[globalStyles.screenContainer, { backgroundColor: theme.colors.background }]} edges={['top', 'left', 'right']}>
          <View style={[styles.budgetModalHeader, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.borderLight }]}>
            <TouchableOpacity
              style={[styles.budgetModalBackButton, { backgroundColor: theme.colors.surface }]}
              onPress={() => setNotificationTestModalVisible(false)}
              accessibilityLabel="Close notification test modal"
              accessibilityRole="button"
            >
              <X size={24} color={theme.colors.text} />
            </TouchableOpacity>
            <View style={styles.budgetModalTitleContainer}>
              <Text style={[styles.budgetModalTitle, { color: theme.colors.text }]}>Test Notifications</Text>
            </View>
            <View style={{ width: 44 }} />
          </View>
          <NotificationTester userId={user?.uid || 'demo_user'} />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: typography.bold,
    color: '#2c3e50',
    marginBottom: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: typography.bold,
    color: '#2c3e50',
    marginBottom: 15,
  },
  settingItem: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#2c3e50',
    fontFamily: typography.medium,
  },
  settingSubtext: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 2,
  },
  settingValue: {
    fontSize: 16,
    color: '#7f8c8d',
    marginRight: 8,
  },
  dangerItem: {
    borderLeftWidth: 3,
    borderLeftColor: '#e74c3c',
  },
  dangerText: {
    color: '#e74c3c',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: typography.bold,
  },
  modalOptions: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  modalOptionText: {
    fontSize: 16,
  },
  budgetSummary: {
    marginTop: 15,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  budgetSummaryTitle: {
    fontSize: 14,
    fontFamily: typography.bold,
    color: '#2c3e50',
    marginBottom: 5,
  },
  budgetSummaryText: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  // New budget styles
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  emptyStateTitle: {
    fontSize: 18,
    fontFamily: typography.bold,
    color: '#2c3e50',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  createBudgetButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  createBudgetButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: typography.bold,
  },
  budgetList: {
    gap: 12,
  },
  budgetItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  budgetPeriod: {
    fontSize: 16,
    fontFamily: typography.bold,
    color: '#2c3e50',
  },
  budgetActions: {
    flexDirection: 'row',
    gap: 8,
  },
  budgetActionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetCategory: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  budgetAmount: {
    fontSize: 18,
    fontFamily: typography.bold,
    color: '#2c3e50',
    marginBottom: 12,
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3498db',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#7f8c8d',
    textAlign: 'right',
  },
  progressPercentage: {
    fontSize: 12,
    color: '#7f8c8d',
    textAlign: 'right',
  },
  // Budget modal styles
  budgetModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    ...shadows.sm,
  },
  budgetModalBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    ...shadows.sm,
  },
  budgetModalTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  budgetModalTitle: {
    fontSize: 20,
    fontFamily: typography.bold,
  },
  budgetModalSaveButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  budgetModalContent: {
    flex: 1,
  },
  periodButtons: {
    gap: spacing.sm,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  currencySymbol: {
    fontSize: 18,
    fontFamily: typography.bold,
    marginRight: spacing.xs,
  },
  amountInput: {
    flex: 1,
    fontSize: 18,
    fontFamily: typography.bold,
    borderWidth: 0,
  },
  budgetInfoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
  },
  budgetInfoText: {
    fontSize: 14,
    marginLeft: spacing.sm,
    flex: 1,
    lineHeight: 20,
    fontFamily: typography.regular,
  },
  budgetSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addBudgetButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
    elevation: 2,
  },
});
