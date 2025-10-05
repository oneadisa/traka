import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../navigation';
import { useStore } from '../store';
import { useToast } from '../contexts/ToastContext';
import { User, UserData } from '../types';
import { 
  User as UserIcon, 
  LogOut, 
  Trash2, 
  ArrowRight, 
  Plus,
  Check,
  Mail,
  Shield,
  ChevronLeft
} from 'lucide-react-native';
import { createGlobalStyles, typography, spacing, borderRadius, shadows } from '../styles/globalStyles';
import { useTheme } from '../contexts/ThemeContext';

type UserManagementScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'UserManagement'>;

interface Props {
  navigation: UserManagementScreenNavigationProp;
}

interface UserWithData extends User {
  userData?: UserData;
  lastActive?: string;
}

export default function UserManagementScreen({ navigation }: Props) {
  const [users, setUsers] = useState<UserWithData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  
  const { 
    user: currentUser, 
    allUsersData, 
    switchUser, 
    clearUserData, 
    signOut,
    loadUserData 
  } = useStore();
  const { showSuccess, showError, showInfo } = useToast();

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      
      // Get all user data from storage
      const allUsersDataStr = await AsyncStorage.getItem('@et/userData');
      const allUsers = allUsersDataStr ? JSON.parse(allUsersDataStr) : {};
      
      // Get user list from storage
      const usersListStr = await AsyncStorage.getItem('@et/usersList');
      const usersList = usersListStr ? JSON.parse(usersListStr) : [];
      
      // Combine user info with their data
      const usersWithData: UserWithData[] = usersList.map((user: User) => ({
        ...user,
        userData: allUsers[user.uid],
        lastActive: allUsers[user.uid]?.lastUpdated,
      }));
      
      setUsers(usersWithData);
    } catch (error) {
      console.error('Error loading users:', error);
      showError('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSwitchUser = async (userId: string) => {
    try {
      const success = await switchUser(userId);
      if (success) {
        showSuccess('Switched user successfully');
        navigation.goBack();
      } else {
        showError('Failed to switch user');
      }
    } catch (error) {
      showError('Error switching user');
    }
  };

  const handleDeleteUser = (user: UserWithData) => {
    Alert.alert(
      'Delete User',
      `Are you sure you want to delete ${user.email}? This will permanently remove all their data.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (user.uid === currentUser?.uid) {
                // If deleting current user, sign out first
                await signOut();
              }
              
              await clearUserData(user.uid);
              showSuccess('User deleted successfully');
              await loadUsers();
            } catch (error) {
              showError('Failed to delete user');
            }
          },
        },
      ]
    );
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      showSuccess('Signed out successfully');
      navigation.navigate('Auth');
    } catch (error) {
      showError('Failed to sign out');
    }
  };

  const formatLastActive = (lastActive?: string) => {
    if (!lastActive) return 'Never';
    
    const date = new Date(lastActive);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  const getAuthTypeIcon = (authType: string) => {
    switch (authType) {
      case 'google':
        return <Shield size={20} color={theme.colors.primary} />;
      case 'local':
        return <Mail size={20} color={theme.colors.textSecondary} />;
      default:
        return <UserIcon size={20} color={theme.colors.textSecondary} />;
    }
  };

  const getAuthTypeLabel = (authType: string) => {
    switch (authType) {
      case 'google':
        return 'Google Account';
      case 'local':
        return 'Email Account';
      default:
        return 'Unknown';
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
        <View style={globalStyles.screenContent}>
          <View style={styles.headerContainer}>
            <TouchableOpacity 
              style={[styles.backButton, { backgroundColor: theme.colors.surface }]}
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <ChevronLeft size={24} color={theme.colors.text} />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Account Management</Text>
            </View>
            <View style={styles.headerRightContainer} />
          </View>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>Loading users...</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={globalStyles.screenContent}>
        <View style={styles.headerContainer}>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: theme.colors.surface }]}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
              <ChevronLeft size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Account Management</Text>
          </View>
          <View style={styles.headerRightContainer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >

        {/* Current User */}
        {currentUser && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Current Account</Text>
            <View style={[styles.userCard, styles.currentUserCard]}>
              <View style={styles.userInfo}>
                <View style={styles.userIconContainer}>
                  {getAuthTypeIcon(currentUser.authType)}
                </View>
                <View style={styles.userDetails}>
                  <Text style={[styles.userEmail, { color: theme.colors.text }]}>{currentUser.email}</Text>
                  <Text style={[styles.userType, { color: theme.colors.textSecondary }]}>
                    {getAuthTypeLabel(currentUser.authType)}
                  </Text>
                  <Text style={[styles.lastActive, { color: theme.colors.textTertiary }]}>
                    Active now
                  </Text>
                </View>
              </View>
              <View style={styles.currentUserBadge}>
                <Check size={16} color={theme.colors.primary} />
              </View>
            </View>
          </View>
        )}

        {/* Other Users */}
        {users.filter(u => u.uid !== currentUser?.uid).length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Other Accounts</Text>
            {users
              .filter(u => u.uid !== currentUser?.uid)
              .map((user) => (
                <View key={user.uid} style={styles.userCard}>
                  <View style={styles.userInfo}>
                    <View style={styles.userIconContainer}>
                      {getAuthTypeIcon(user.authType)}
                    </View>
                    <View style={styles.userDetails}>
                      <Text style={[styles.userEmail, { color: theme.colors.text }]}>{user.email}</Text>
                      <Text style={[styles.userType, { color: theme.colors.textSecondary }]}>
                        {getAuthTypeLabel(user.authType)}
                      </Text>
                      <Text style={[styles.lastActive, { color: theme.colors.textTertiary }]}>
                        Last active: {formatLastActive(user.lastActive)}
                      </Text>
                      {user.userData && (
                        <Text style={[styles.dataInfo, { color: theme.colors.textTertiary }]}>
                          {user.userData.expenses.length} expenses, {user.userData.categories.length} categories
                        </Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.userActions}>
                    <TouchableOpacity
                      style={styles.switchButton}
                      onPress={() => handleSwitchUser(user.uid)}
                    >
                      <ArrowRight size={20} color={theme.colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => handleDeleteUser(user)}
                    >
                      <Trash2 size={20} color={theme.colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={styles.signOutButton}
            onPress={handleSignOut}
          >
            <LogOut size={20} color={theme.colors.error} />
            <Text style={[styles.signOutText, { color: theme.colors.error }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={[styles.infoText, { color: theme.colors.textTertiary }]}>
            Each account has its own separate data. You can switch between accounts 
            to access different expense data sets.
          </Text>
        </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.base,
    color: '#4A4A4A',
    fontFamily: typography.regular,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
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
    fontSize: typography.xl,
    fontFamily: typography.bold,
    color: '#1A1A1A',
  },
  headerRightContainer: {
    width: 44,
  },
  section: {
    marginVertical: spacing['2xl'],
  },
  sectionTitle: {
    fontSize: typography.lg,
    fontFamily: typography.medium,
    color: '#1A1A1A',
    marginBottom: spacing.md,
    paddingHorizontal: spacing['2xl'],
  },
  userCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: spacing['2xl'],
    marginBottom: spacing.md,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.sm,
  },
  currentUserCard: {
    borderWidth: 2,
    borderColor: '#2D5A3D',
    backgroundColor: '#2D5A3D20',
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  userIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  userDetails: {
    flex: 1,
  },
  userEmail: {
    fontSize: typography.base,
    fontFamily: typography.medium,
    color: '#1A1A1A',
    marginBottom: spacing.xs,
  },
  userType: {
    fontSize: typography.sm,
    color: '#4A4A4A',
    fontFamily: typography.regular,
    marginBottom: spacing.xs,
  },
  lastActive: {
    fontSize: typography.xs,
    color: '#999999',
    fontFamily: typography.regular,
  },
  dataInfo: {
    fontSize: typography.xs,
    color: '#999999',
    fontFamily: typography.regular,
    marginTop: spacing.xs,
  },
  currentUserBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2D5A3D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2D5A3D20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#C65D5D20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionsSection: {
    padding: spacing['2xl'],
  },
  signOutButton: {
    backgroundColor: '#ffffff',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#C65D5D',
    ...shadows.sm,
  },
  signOutText: {
    fontSize: typography.base,
    fontFamily: typography.medium,
    color: '#C65D5D',
    marginLeft: spacing.sm,
  },
  infoSection: {
    padding: spacing['2xl'],
    paddingTop: 0,
  },
  infoText: {
    fontSize: typography.sm,
    color: '#999999',
    fontFamily: typography.regular,
    lineHeight: 20,
    textAlign: 'center',
  },
});