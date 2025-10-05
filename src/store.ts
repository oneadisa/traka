import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { nanoid } from "nanoid";
import { Expense, Category, Settings, Filters, Budget, UUID, ISODate, User, AuthState, NotificationSettings, BudgetPeriod, LocalUser, UserData, UserDataState } from "./types";
import {
  STORAGE_KEYS,
  DEFAULT_CURRENCY,
  DEFAULT_THEME,
  DEFAULT_EXPORT_FORMAT,
  DEFAULT_FIRST_DAY_OF_WEEK,
  AUTH_ERRORS,
  LIMITS,
  AuthError,
} from "./constants";
import { errorHandler, handleStorageError, withErrorHandling } from "./utils/errorHandler";
import { verifyAccount, fireTransaction } from "./utils/demoApi";
import { webSocketService, TransactionCreatedData } from "./services/WebSocketService";
import * as Notifications from 'expo-notifications';
// Firebase imports for Google sign-in only
import { auth, configureGoogleSignIn } from "./config/firebase";
import { 
  signInWithCredential,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  GoogleAuthProvider,
} from "firebase/auth";
// GoogleSignin will be imported dynamically when needed
import * as bcrypt from 'bcryptjs';

// Default seed categories
const DEFAULT_CATEGORIES: Omit<Category, "id">[] = [
  {
    name: "Food & Drinks",
    icon: "restaurant-outline",
    color: "#FF6B6B",
    isDefault: true,
    order: 1,
  },
  {
    name: "Transportation",
    icon: "car-outline",
    color: "#4ECDC4",
    isDefault: true,
    order: 2,
  },
  {
    name: "Shopping",
    icon: "bag-outline",
    color: "#45B7D1",
    isDefault: true,
    order: 3,
  },
  {
    name: "Entertainment",
    icon: "film-outline",
    color: "#96CEB4",
    isDefault: true,
    order: 4,
  },
  {
    name: "Bills & Utilities",
    icon: "receipt-outline",
    color: "#FFEAA7",
    isDefault: true,
    order: 5,
  },
  {
    name: "Healthcare",
    icon: "medical-outline",
    color: "#DDA0DD",
    isDefault: true,
    order: 6,
  },
  {
    name: "Education",
    icon: "school-outline",
    color: "#98D8C8",
    isDefault: true,
    order: 7,
  },
  {
    name: "Travel",
    icon: "airplane-outline",
    color: "#F7DC6F",
    isDefault: true,
    order: 8,
  },
  {
    name: "Other",
    icon: "ellipsis-horizontal-outline",
    color: "#BB8FCE",
    isDefault: true,
    order: 9,
  },
];

const DEFAULT_SETTINGS: Settings = {
  currency: DEFAULT_CURRENCY,
  firstDayOfWeek: DEFAULT_FIRST_DAY_OF_WEEK,
  theme: DEFAULT_THEME,
  reminderEnabled: false,
  reminderTime: '20:00',
  reminderMessage: 'Don\'t forget to log your expenses today!',
  exportFormat: DEFAULT_EXPORT_FORMAT,
};

const DEFAULT_FILTERS: Filters = {};

interface StoreState extends AuthState, UserDataState {
  expenses: Expense[];
  categories: Category[];
  settings: Settings;
  filters: Filters;
  budgets: Budget[]; // Optional feature: Budget management

  addExpense: (
    expense: Omit<Expense, "id" | "createdAt" | "updatedAt">
  ) => Promise<boolean>;
  updateExpense: (
    id: UUID,
    updates: Partial<Omit<Expense, "id" | "createdAt" | "updatedAt">>
  ) => Promise<boolean>;
  deleteExpense: (id: UUID) => Promise<boolean>;
  setFilters: (filters: Partial<Filters>) => void;
  clearFilters: () => void;
  addCategory: (category: Omit<Category, "id" | "order">) => Promise<boolean>;
  updateCategory: (id: UUID, updates: Partial<Omit<Category, "id">>) => Promise<boolean>;
  deleteCategory: (id: UUID, reassignToId?: UUID) => Promise<boolean>;
  reorderCategories: (categoryIds: UUID[]) => Promise<boolean>;
  updateSettings: (updates: Partial<Settings>) => Promise<boolean>;
  // Optional feature: Budget management methods
  addBudget: (budget: Omit<Budget, "id">) => Promise<boolean>;
  updateBudget: (id: UUID, updates: Partial<Omit<Budget, "id">>) => Promise<boolean>;
  deleteBudget: (id: UUID) => Promise<boolean>;
  getBudgetProgress: (budgetId: UUID, period: string) => { spent: number; remaining: number; percentage: number };
  // Optional feature: Reminder and notification methods
  updateReminderSettings: (settings: Partial<NotificationSettings>) => Promise<boolean>;
  scheduleReminder: () => Promise<boolean>;
  cancelReminder: () => Promise<void>;
  testNotification: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
  batchSaveToStorage: () => Promise<void>;
  clearError: () => void;
  trackEvent: (eventName: string, properties?: Record<string, any>) => void;
  syncDemoTransactions: () => Promise<void>;
  
  // User data management methods
  loadUserData: (userId: string) => Promise<boolean>;
  saveUserData: (userId: string, userData: UserData) => Promise<boolean>;
  createUserData: (userId: string) => Promise<UserData>;
  switchUser: (userId: string) => Promise<boolean>;
  clearUserData: (userId: string) => Promise<boolean>;
  clearAllData: () => Promise<boolean>;
  migrateLegacyData: () => Promise<boolean>;
  addUserToList: (user: User) => Promise<boolean>;
  removeUserFromList: (userId: string) => Promise<boolean>;
  getUsersList: () => Promise<User[]>;
  
  // Auth methods
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string) => Promise<boolean>;
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<boolean>;
  setPin: (pin: string) => Promise<boolean>;
  verifyPin: (pin: string) => Promise<boolean>;
  resetPin: () => Promise<void>;
  initializeAuth: () => void;
}

export const useStore = create<StoreState>((set, get) => ({
  expenses: [],
  categories: [],
  settings: DEFAULT_SETTINGS,
  filters: DEFAULT_FILTERS,
  budgets: [], // Optional feature: Budget management
  isLoading: false,
  error: null,
  
  // Auth state
  user: null,
  isAuthenticated: false,
  
  // User data state
  currentUserData: null,
  allUsersData: {},

  addExpense: async (expenseData) => {
    try {
      set({ isLoading: true, error: null });
      
      const now = new Date().toISOString() as ISODate;
      const newExpense: Expense = {
        ...expenseData,
        id: nanoid(),
        createdAt: now,
        updatedAt: now,
      };

      set((state) => ({
        expenses: [...state.expenses, newExpense],
        isLoading: false,
      }));

      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'save');
      set({ isLoading: false, error: 'Failed to add expense' });
      return false;
    }
  },

  updateExpense: async (id, updates) => {
    try {
      set({ isLoading: true, error: null });
      
      set((state) => ({
        expenses: state.expenses.map((expense) =>
          expense.id === id
            ? {
                ...expense,
                ...updates,
                updatedAt: new Date().toISOString() as ISODate,
              }
            : expense
        ),
        isLoading: false,
      }));

      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'save');
      set({ isLoading: false, error: 'Failed to update expense' });
      return false;
    }
  },

  deleteExpense: async (id) => {
    try {
      set({ isLoading: true, error: null });
      
      set((state) => ({
        expenses: state.expenses.filter((expense) => expense.id !== id),
        isLoading: false,
      }));

      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'delete');
      set({ isLoading: false, error: 'Failed to delete expense' });
      return false;
    }
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  clearFilters: () => {
    set({ filters: DEFAULT_FILTERS });
  },

  addCategory: async (categoryData) => {
    try {
      set({ isLoading: true, error: null });
      
      const state = get();
      const maxOrder = Math.max(0, ...state.categories.map((c) => c.order || 0));

      const newCategory: Category = {
        ...categoryData,
        id: nanoid(),
        order: maxOrder + 1,
      };

      set((state) => ({
        categories: [...state.categories, newCategory],
        isLoading: false,
      }));

      get().trackEvent('category_added', { categoryId: newCategory.id, categoryName: newCategory.name });
      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'save');
      set({ isLoading: false, error: 'Failed to add category' });
      return false;
    }
  },

  updateCategory: async (id, updates) => {
    try {
      set({ isLoading: true, error: null });
      
      set((state) => ({
        categories: state.categories.map((category) =>
          category.id === id ? { ...category, ...updates } : category
        ),
        isLoading: false,
      }));

      get().trackEvent('category_updated', { categoryId: id, updates });
      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'save');
      set({ isLoading: false, error: 'Failed to update category' });
      return false;
    }
  },

  deleteCategory: async (id, reassignToId) => {
    try {
      set({ isLoading: true, error: null });
      
      const state = get();
      const categoryToDelete = state.categories.find((c) => c.id === id);

      if (categoryToDelete?.isDefault) {
        console.warn("Cannot delete default category");
        set({ isLoading: false, error: 'Cannot delete default category' });
        return false;
      }

      if (reassignToId) {
        set((state) => ({
          expenses: state.expenses.map((expense) =>
            expense.categoryId === id
              ? { ...expense, categoryId: reassignToId }
              : expense
          ),
        }));
      }

      set((state) => ({
        categories: state.categories.filter((category) => category.id !== id),
        isLoading: false,
      }));

      get().trackEvent('category_deleted', { 
        categoryId: id, 
        categoryName: categoryToDelete?.name,
        reassignedTo: reassignToId 
      });
      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'delete');
      set({ isLoading: false, error: 'Failed to delete category' });
      return false;
    }
  },

  reorderCategories: async (categoryIds) => {
    try {
      set({ isLoading: true, error: null });
      
      set((state) => {
        const reorderedCategories = categoryIds.map((id, index) => {
          const category = state.categories.find(c => c.id === id);
          return category ? { ...category, order: index + 1 } : null;
        }).filter(Boolean) as Category[];

        const unchangedCategories = state.categories.filter(
          category => !categoryIds.includes(category.id)
        );

        return {
          categories: [...reorderedCategories, ...unchangedCategories],
          isLoading: false,
        };
      });

      get().trackEvent('categories_reordered', { categoryIds });
      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'save');
      set({ isLoading: false, error: 'Failed to reorder categories' });
      return false;
    }
  },

  updateSettings: async (updates) => {
    try {
      set({ isLoading: true, error: null });
      
      set((state) => ({
        settings: { ...state.settings, ...updates },
        isLoading: false,
      }));

      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'save');
      set({ isLoading: false, error: 'Failed to update settings' });
      return false;
    }
  },

  // Optional feature: Budget management methods
  addBudget: async (budgetData) => {
    try {
      set({ isLoading: true, error: null });
      
      const newBudget: Budget = {
        ...budgetData,
        id: nanoid(),
      };

      set((state) => ({
        budgets: [...state.budgets, newBudget],
        isLoading: false,
      }));

      get().trackEvent('budget_added', { budgetId: newBudget.id, period: newBudget.period });
      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'save');
      set({ isLoading: false, error: 'Failed to add budget' });
      return false;
    }
  },

  updateBudget: async (id, updates) => {
    try {
      set({ isLoading: true, error: null });
      
      set((state) => ({
        budgets: state.budgets.map((budget) =>
          budget.id === id ? { ...budget, ...updates } : budget
        ),
        isLoading: false,
      }));

      get().trackEvent('budget_updated', { budgetId: id, updates });
      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'save');
      set({ isLoading: false, error: 'Failed to update budget' });
      return false;
    }
  },

  deleteBudget: async (id) => {
    try {
      set({ isLoading: true, error: null });
      
      set((state) => ({
        budgets: state.budgets.filter((budget) => budget.id !== id),
        isLoading: false,
      }));

      get().trackEvent('budget_deleted', { budgetId: id });
      await get().saveToStorage();
      return true;
    } catch (error) {
      handleStorageError(error, 'delete');
      set({ isLoading: false, error: 'Failed to delete budget' });
      return false;
    }
  },

  getBudgetProgress: (budgetId, period) => {
    const state = get();
    const budget = state.budgets.find(b => b.id === budgetId);
    
    if (!budget) {
      return { spent: 0, remaining: 0, percentage: 0 };
    }

    // Calculate spent amount for the budget period
    const startDate = new Date(budget.startDate);
    const endDate = new Date(budget.endDate);
    
    const relevantExpenses = state.expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= startDate && expenseDate <= endDate &&
        (budget.categoryId ? expense.categoryId === budget.categoryId : true);
    });

    const spent = relevantExpenses.reduce((total, expense) => total + expense.amount, 0);
    const remaining = Math.max(0, budget.amount - spent);
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

    return { spent, remaining, percentage };
  },

  loadFromStorage: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // First, try to migrate legacy data if needed
      await get().migrateLegacyData();
      
      // Load current user from AsyncStorage
      const currentUserStr = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      const currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;
      
      if (currentUser) {
        // Set the current user in the store
        set({ user: currentUser, isAuthenticated: true });
        // Load user-specific data
        await get().loadUserData(currentUser.uid);
      } else {
        // No user logged in, set defaults
        set({
          expenses: [],
          categories: DEFAULT_CATEGORIES.map((cat) => ({
            ...cat,
            id: nanoid(),
          })),
          settings: DEFAULT_SETTINGS,
          filters: DEFAULT_FILTERS,
          budgets: [],
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      }
    } catch (error) {
      handleStorageError(error, 'load');
      console.error("Error loading from storage:", error);

      set({
        expenses: [],
        categories: DEFAULT_CATEGORIES.map((cat) => ({
          ...cat,
          id: nanoid(),
        })),
        settings: DEFAULT_SETTINGS,
        filters: DEFAULT_FILTERS,
        budgets: [],
        isLoading: false,
        error: 'Failed to load data',
      });
    }
  },

  saveToStorage: async () => {
    try {
      const state = get();
      const currentUser = state.user;
      
      if (!currentUser) {
        console.warn('No user logged in, cannot save data');
        return;
      }
      
      // Create user data object
      const userData: UserData = {
        userId: currentUser.uid,
        expenses: state.expenses,
        categories: state.categories,
        settings: state.settings,
        budgets: state.budgets,
        lastUpdated: new Date().toISOString(),
      };
      
      // Save user-specific data
      await get().saveUserData(currentUser.uid, userData);
    } catch (error) {
      handleStorageError(error, 'save');
      console.error("Error saving to storage:", error);
    }
  },

  // Batch save to storage for better performance
  batchSaveToStorage: async () => {
    try {
      const state = get();
      const currentUser = state.user;
      
      if (!currentUser) {
        console.warn('No user logged in, cannot save data');
        return;
      }
      
      // Create user data object
      const userData: UserData = {
        userId: currentUser.uid,
        expenses: state.expenses,
        categories: state.categories,
        settings: state.settings,
        budgets: state.budgets,
        lastUpdated: new Date().toISOString(),
      };
      
      // Save user-specific data
      await get().saveUserData(currentUser.uid, userData);
    } catch (error) {
      handleStorageError(error, 'save');
      console.error("Error batch saving to storage:", error);
    }
  },

  // Clear error state
  clearError: () => {
    set({ error: null });
  },

  trackEvent: (eventName, properties = {}) => {
    // Simple analytics tracking - in a real app, you'd integrate with Firebase Analytics, Mixpanel, etc.
    console.log(`Analytics Event: ${eventName}`, properties);
    
    // You can add actual analytics integration here
    // Example: analytics().logEvent(eventName, properties);
  },

  // User data management methods
  loadUserData: async (userId) => {
    try {
      set({ isLoading: true, error: null });
      
      // Load all user data from storage
      const allUsersDataStr = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      const allUsersData = allUsersDataStr ? JSON.parse(allUsersDataStr) : {};
      
      // Get specific user data
      const userData = allUsersData[userId];
      
      if (userData) {
        // Update store with user-specific data
        set((state) => ({
          expenses: userData.expenses || [],
          categories: userData.categories || [],
          settings: userData.settings || DEFAULT_SETTINGS,
          budgets: userData.budgets || [],
          currentUserData: userData,
          allUsersData,
          isLoading: false,
          error: null,
        }));
        
        get().trackEvent('user_data_loaded', { userId });
        return true;
      } else {
        // Create new user data if doesn't exist
        const newUserData = await get().createUserData(userId);
        set((state) => ({
          expenses: newUserData.expenses,
          categories: newUserData.categories,
          settings: newUserData.settings,
          budgets: newUserData.budgets,
          currentUserData: newUserData,
          allUsersData: { ...allUsersData, [userId]: newUserData },
          isLoading: false,
          error: null,
        }));
        
        await get().saveUserData(userId, newUserData);
        get().trackEvent('user_data_created', { userId });
        return true;
      }
    } catch (error) {
      console.error('Load user data error:', error);
      set({ error: 'Failed to load user data', isLoading: false });
      return false;
    }
  },

  saveUserData: async (userId, userData) => {
    try {
      const state = get();
      const updatedUserData = {
        ...userData,
        lastUpdated: new Date().toISOString(),
      };
      
      const updatedAllUsersData = {
        ...state.allUsersData,
        [userId]: updatedUserData,
      };
      
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedAllUsersData));
      
      set((state) => ({
        allUsersData: updatedAllUsersData,
        currentUserData: updatedUserData,
      }));
      
      get().trackEvent('user_data_saved', { userId });
      return true;
    } catch (error) {
      console.error('Save user data error:', error);
      set({ error: 'Failed to save user data' });
      return false;
    }
  },

  createUserData: async (userId) => {
    const now = new Date().toISOString();
    
    // Create default categories for new user
    const defaultCategories = DEFAULT_CATEGORIES.map((cat) => ({
      ...cat,
      id: nanoid(),
    }));
    
    const newUserData: UserData = {
      userId,
      expenses: [],
      categories: defaultCategories,
      settings: { ...DEFAULT_SETTINGS },
      budgets: [],
      lastUpdated: now,
    };
    
    return newUserData;
  },

  switchUser: async (userId) => {
    try {
      set({ isLoading: true, error: null });
      
      // Get the user information from the users list
      const usersList = await get().getUsersList();
      const targetUser = usersList.find(user => user.uid === userId);
      
      if (!targetUser) {
        set({ error: 'User not found', isLoading: false });
        return false;
      }
      
      const success = await get().loadUserData(userId);
      if (success) {
        // Update the current user object with the target user's information
        set({ user: targetUser });
        
        // Update current user in storage
        await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(targetUser));
        
        get().trackEvent('user_switched', { userId });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Switch user error:', error);
      set({ error: 'Failed to switch user', isLoading: false });
      return false;
    }
  },

  clearUserData: async (userId) => {
    try {
      set({ isLoading: true, error: null });
      
      const state = get();
      const updatedAllUsersData = { ...state.allUsersData };
      delete updatedAllUsersData[userId];
      
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedAllUsersData));
      
      // Remove user from users list
      await get().removeUserFromList(userId);
      
      set((state) => ({
        allUsersData: updatedAllUsersData,
        currentUserData: null,
        expenses: [],
        categories: [],
        settings: DEFAULT_SETTINGS,
        budgets: [],
        isLoading: false,
        error: null,
      }));
      
      get().trackEvent('user_data_cleared', { userId });
      return true;
    } catch (error) {
      console.error('Clear user data error:', error);
      set({ error: 'Failed to clear user data', isLoading: false });
      return false;
    }
  },

  clearAllData: async () => {
    try {
      set({ isLoading: true, error: null });
      
      const state = get();
      const currentUser = state.user;
      
      if (!currentUser) {
        set({ error: 'No user logged in', isLoading: false });
        return false;
      }
      
      // Clear all data for current user
      const updatedAllUsersData = { ...state.allUsersData };
      updatedAllUsersData[currentUser.uid] = {
        userId: currentUser.uid,
        expenses: [],
        categories: DEFAULT_CATEGORIES.map((cat) => ({
          ...cat,
          id: nanoid(),
        })),
        settings: DEFAULT_SETTINGS,
        budgets: [],
        lastUpdated: new Date().toISOString(),
      };
      
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedAllUsersData));
      
      // Update store with cleared data
      set((state) => ({
        allUsersData: updatedAllUsersData,
        currentUserData: updatedAllUsersData[currentUser.uid],
        expenses: [],
        categories: DEFAULT_CATEGORIES.map((cat) => ({
          ...cat,
          id: nanoid(),
        })),
        settings: DEFAULT_SETTINGS,
        budgets: [],
        isLoading: false,
        error: null,
      }));
      
      get().trackEvent('all_data_cleared', { userId: currentUser.uid });
      return true;
    } catch (error) {
      console.error('Clear all data error:', error);
      set({ error: 'Failed to clear all data', isLoading: false });
      return false;
    }
  },

  migrateLegacyData: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // Check if migration is needed
      const hasUserData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (hasUserData) {
        set({ isLoading: false });
        return true; // Already migrated
      }
      
      // Load legacy data
      const expensesData = await AsyncStorage.getItem(STORAGE_KEYS.EXPENSES);
      const categoriesData = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
      const settingsData = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      const budgetsData = await AsyncStorage.getItem(STORAGE_KEYS.BUDGETS);
      
      const expenses = expensesData ? JSON.parse(expensesData) : [];
      let categories = categoriesData ? JSON.parse(categoriesData) : [];
      const settings = settingsData ? JSON.parse(settingsData) : DEFAULT_SETTINGS;
      const budgets = budgetsData ? JSON.parse(budgetsData) : [];
      
      // Create default categories if none exist
      if (categories.length === 0) {
        categories = DEFAULT_CATEGORIES.map((cat) => ({
          ...cat,
          id: nanoid(),
        }));
      }
      
      // Create migration user ID
      const migrationUserId = 'legacy_migration_user';
      
      // Create user data from legacy data
      const migratedUserData: UserData = {
        userId: migrationUserId,
        expenses,
        categories,
        settings,
        budgets,
        lastUpdated: new Date().toISOString(),
      };
      
      // Save migrated data
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify({
        [migrationUserId]: migratedUserData
      }));
      
      // Update store with migrated data
      set((state) => ({
        expenses,
        categories,
        settings,
        budgets,
        currentUserData: migratedUserData,
        allUsersData: { [migrationUserId]: migratedUserData },
        isLoading: false,
        error: null,
      }));
      
      get().trackEvent('legacy_data_migrated', { userId: migrationUserId });
      return true;
    } catch (error) {
      console.error('Migration error:', error);
      set({ error: 'Failed to migrate legacy data', isLoading: false });
      return false;
    }
  },

  addUserToList: async (user) => {
    try {
      const existingUsersStr = await AsyncStorage.getItem(STORAGE_KEYS.USERS_LIST);
      const existingUsers = existingUsersStr ? JSON.parse(existingUsersStr) : [];
      
      // Check if user already exists
      const userExists = existingUsers.some((u: User) => u.uid === user.uid);
      if (userExists) {
        return true; // User already exists
      }
      
      // Add user to list
      const updatedUsers = [...existingUsers, user];
      await AsyncStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(updatedUsers));
      
      get().trackEvent('user_added_to_list', { userId: user.uid });
      return true;
    } catch (error) {
      console.error('Add user to list error:', error);
      return false;
    }
  },

  removeUserFromList: async (userId) => {
    try {
      const existingUsersStr = await AsyncStorage.getItem(STORAGE_KEYS.USERS_LIST);
      const existingUsers = existingUsersStr ? JSON.parse(existingUsersStr) : [];
      
      // Remove user from list
      const updatedUsers = existingUsers.filter((u: User) => u.uid !== userId);
      await AsyncStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(updatedUsers));
      
      get().trackEvent('user_removed_from_list', { userId });
      return true;
    } catch (error) {
      console.error('Remove user from list error:', error);
      return false;
    }
  },

  getUsersList: async () => {
    try {
      const usersStr = await AsyncStorage.getItem(STORAGE_KEYS.USERS_LIST);
      return usersStr ? JSON.parse(usersStr) : [];
    } catch (error) {
      console.error('Get users list error:', error);
      return [];
    }
  },

  // Auth methods
  signIn: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        set({ error: AUTH_ERRORS.INVALID_EMAIL, isLoading: false });
        return false;
      }

      // Validate password length
      if (password.length < LIMITS.MIN_PASSWORD_LENGTH) {
        set({ error: AUTH_ERRORS.WEAK_PASSWORD, isLoading: false });
        return false;
      }

      // Check for local user in AsyncStorage
      const localUsersData = await AsyncStorage.getItem(STORAGE_KEYS.USERS_LIST);
      if (!localUsersData) {
        set({ error: AUTH_ERRORS.USER_NOT_FOUND, isLoading: false });
        return false;
      }

      const localUsers: LocalUser[] = JSON.parse(localUsersData);
      const user = localUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user) {
        set({ error: AUTH_ERRORS.USER_NOT_FOUND, isLoading: false });
        return false;
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        set({ error: AUTH_ERRORS.INVALID_CREDENTIALS, isLoading: false });
        return false;
      }

      // Create user object for store
      const storeUser: User = {
        uid: user.uid,
        email: user.email,
        authType: 'local'
      };

      // Store current user in AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(storeUser));
      
      set({ 
        user: storeUser, 
        isAuthenticated: true, 
        isLoading: false, 
        error: null 
      });

      // Load user-specific data
      await get().loadUserData(storeUser.uid);

      get().trackEvent('auth_sign_in', { method: 'local' });
      return true;
    } catch (error: any) {
      console.error('Sign in error:', error);
      set({ error: AUTH_ERRORS.NETWORK_ERROR, isLoading: false });
      return false;
    }
  },

  signUp: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        set({ error: AUTH_ERRORS.INVALID_EMAIL, isLoading: false });
        return false;
      }

      // Validate password length
      if (password.length < LIMITS.MIN_PASSWORD_LENGTH) {
        set({ error: AUTH_ERRORS.WEAK_PASSWORD, isLoading: false });
        return false;
      }

      // Check if email already exists
      const existingUsersData = await AsyncStorage.getItem(STORAGE_KEYS.USERS_LIST);
      if (existingUsersData) {
        const existingUsers: LocalUser[] = JSON.parse(existingUsersData);
        const existingUser = existingUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (existingUser) {
          set({ error: AUTH_ERRORS.EMAIL_IN_USE, isLoading: false });
          return false;
        }
      }

      // Hash password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // Create new local user
      const newUser: LocalUser = {
        uid: nanoid(),
        email: email.toLowerCase(),
        passwordHash,
        authType: 'local',
        createdAt: new Date().toISOString()
      };

      // Store user in AsyncStorage
      const users = existingUsersData ? JSON.parse(existingUsersData) : [];
      users.push(newUser);
      await AsyncStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(users));

      // Create user object for store
      const storeUser: User = {
        uid: newUser.uid,
        email: newUser.email,
        authType: 'local'
      };
      
      // Set onboarding as seen for new users
      await AsyncStorage.setItem(STORAGE_KEYS.SEEN_ONBOARDING, 'true');
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(storeUser));
      
      set({ 
        user: storeUser, 
        isAuthenticated: true, 
        isLoading: false, 
        error: null 
      });

      // Load user-specific data (will create new user data)
      await get().loadUserData(storeUser.uid);

      get().trackEvent('auth_sign_up', { method: 'local' });
      return true;
    } catch (error: any) {
      console.error('Sign up error:', error);
      set({ error: AUTH_ERRORS.NETWORK_ERROR, isLoading: false });
      return false;
    }
  },

  signInWithGoogle: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // Dynamically import GoogleSignin to avoid TurboModule error on startup
      let GoogleSignin;
      try {
        const googleSigninModule = await import('@react-native-google-signin/google-signin');
        GoogleSignin = googleSigninModule.GoogleSignin;
      } catch (importError) {
        console.log('Google Sign-In module not available:', importError);
        set({ 
          error: 'Google Sign-In requires a development build. Please use local authentication for now.', 
          isLoading: false 
        });
        return false;
      }
      
      // Check if Google Sign-In is available (not available in Expo Go)
      try {
        // Try to access GoogleSignin to see if it's available
        await GoogleSignin.hasPlayServices();
      } catch (error) {
        set({ 
          error: 'Google Sign-In requires a development build. Please use local authentication for now.', 
          isLoading: false 
        });
        return false;
      }
      
      // Configure Google Sign-In
      const { iosClientId, androidClientId } = configureGoogleSignIn();
      
      if (!iosClientId || !androidClientId) {
        set({ error: 'Google Sign-In not configured', isLoading: false });
        return false;
      }
      
      // FRESH FIREBASE CONFIGURATION - Using clean google-services.json
      console.log('🆕 FRESH Google Sign-In configuration with clean Firebase setup');
      
      try {
        // First, try to sign out any existing session
        await GoogleSignin.signOut();
      } catch (e) {
        console.log('No existing session to sign out');
      }
      
      // ULTIMATE FIX - Use Android client ID as webClientId
      GoogleSignin.configure({
        webClientId: '837882141909-t74kblvl8jj5cm1nubhk6rccn2q7lr0t.apps.googleusercontent.com', // Android client ID (client_type: 1)
        iosClientId,
        offlineAccess: true,
      });
      
      // Check if Google Play Services are available
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      
      // Get the users ID token
      const result = await GoogleSignin.signIn();
      const idToken = result.data?.idToken;
      
      if (!idToken) {
        set({ error: AUTH_ERRORS.NETWORK_ERROR, isLoading: false });
        return false;
      }
      
      // Create a Google credential with the token
      const googleCredential = GoogleAuthProvider.credential(idToken);
      
      // Sign-in the user with the credential
      const userCredential = await signInWithCredential(auth, googleCredential);
      const user: User = {
        uid: userCredential.user.uid,
        email: userCredential.user.email || '',
        authType: 'google'
      };

      // Store user in AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
      
      // Add user to users list
      await get().addUserToList(user);
      
      set({ 
        user, 
        isAuthenticated: true, 
        isLoading: false, 
        error: null 
      });

      // Load user-specific data
      await get().loadUserData(user.uid);

      get().trackEvent('auth_sign_in', { method: 'google' });
      return true;
    } catch (error: any) {
      console.error('Google sign in error:', error);
      
      // Check if it's a TurboModule error
      if (error.message?.includes('TurboModuleRegistry.getEnforcing') || 
          error.message?.includes('RNGoogleSignin')) {
        set({ 
          error: 'Google Sign-In requires a development build. Please use local authentication for now.', 
          isLoading: false 
        });
      } else {
        let errorMessage = AUTH_ERRORS.NETWORK_ERROR;
        
        if (error.code === 'auth/network-request-failed') {
          errorMessage = AUTH_ERRORS.NETWORK_ERROR;
        }
        
        set({ error: errorMessage as string, isLoading: false });
      }
      return false;
    }
  },

  signOut: async () => {
    try {
      set({ isLoading: true, error: null });
      
      const currentUser = get().user;
      
      // Sign out from Firebase if Google user
      if (currentUser?.authType === 'google') {
        await firebaseSignOut(auth);
        
        // Dynamically import GoogleSignin for sign out
        try {
          const googleSigninModule = await import('@react-native-google-signin/google-signin');
          const GoogleSignin = googleSigninModule.GoogleSignin;
          await GoogleSignin.signOut();
        } catch (importError) {
          console.log('Google Sign-In module not available for sign out:', importError);
          // Continue with sign out even if GoogleSignin is not available
        }
      }
      
      // Clear current session from AsyncStorage (but keep user credentials)
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      await AsyncStorage.removeItem(STORAGE_KEYS.SEEN_ONBOARDING);
      
      set({ 
        user: null, 
        isAuthenticated: false, 
        isLoading: false, 
        error: null,
        currentUserData: null,
        expenses: [],
        categories: [],
        settings: DEFAULT_SETTINGS,
        budgets: [],
      });

      get().trackEvent('auth_sign_out');
    } catch (error) {
      console.error('Sign out error:', error);
      set({ error: 'Failed to sign out', isLoading: false });
    }
  },

  resetPassword: async (email) => {
    // Password reset not supported for local auth
    set({ error: 'Reset not supported for local auth', isLoading: false });
    return false;
  },

  setPin: async (pin) => {
    try {
      set({ isLoading: true, error: null });
      
      // Validate PIN length
      if (pin.length < 4 || pin.length > LIMITS.PIN_LENGTH) {
        set({ 
          error: pin.length < 4 ? AUTH_ERRORS.PIN_TOO_SHORT : AUTH_ERRORS.PIN_TOO_LONG, 
          isLoading: false 
        });
        return false;
      }

      // Store PIN in AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEYS.PIN, pin);
      
      set({ isLoading: false, error: null });
      get().trackEvent('auth_pin_set');
      return true;
    } catch (error) {
      console.error('Set PIN error:', error);
      set({ error: 'Failed to set PIN', isLoading: false });
      return false;
    }
  },

  verifyPin: async (pin) => {
    try {
      set({ isLoading: true, error: null });
      
      const storedPin = await AsyncStorage.getItem(STORAGE_KEYS.PIN);
      
      if (!storedPin) {
        set({ error: AUTH_ERRORS.PIN_MISMATCH, isLoading: false });
        return false;
      }
      
      if (storedPin !== pin) {
        set({ error: AUTH_ERRORS.PIN_MISMATCH, isLoading: false });
        return false;
      }
      
      set({ isLoading: false, error: null });
      return true;
    } catch (error) {
      console.error('Verify PIN error:', error);
      set({ error: AUTH_ERRORS.PIN_MISMATCH, isLoading: false });
      return false;
    }
  },

  resetPin: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // Clear PIN from AsyncStorage
      await AsyncStorage.removeItem(STORAGE_KEYS.PIN);
      
      // Clear all data except settings
      const keysToKeep = [STORAGE_KEYS.SETTINGS];
      const allKeys = await AsyncStorage.getAllKeys();
      const keysToRemove = allKeys.filter(key => !keysToKeep.includes(key as any));
      
      if (keysToRemove.length > 0) {
        await AsyncStorage.multiRemove(keysToRemove);
      }
      
      set({ isLoading: false, error: null });
    } catch (error) {
      console.error('Reset PIN error:', error);
      set({ error: 'Failed to reset PIN', isLoading: false });
    }
  },

  initializeAuth: async () => {
    try {
      // Check for cached user in AsyncStorage
      const cachedUserData = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      
      if (cachedUserData) {
        const cachedUser: User = JSON.parse(cachedUserData);
        
        // If it's a Google user, verify with Firebase
        if (cachedUser.authType === 'google') {
          try {
            // Set up Firebase Auth state listener for Google users
            const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
              if (firebaseUser && firebaseUser.uid === cachedUser.uid) {
                set({ 
                  user: cachedUser, 
                  isAuthenticated: true, 
                  isLoading: false, 
                  error: null 
                });
                // Load user-specific data
                await get().loadUserData(cachedUser.uid);
              } else {
                // Clear user if Firebase auth doesn't match
                await AsyncStorage.removeItem(STORAGE_KEYS.USER);
                await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
                set({ 
                  user: null, 
                  isAuthenticated: false, 
                  isLoading: false, 
                  error: null,
                  currentUserData: null,
                  expenses: [],
                  categories: [],
                  settings: DEFAULT_SETTINGS,
                  budgets: [],
                });
              }
            });
            
            return unsubscribe;
          } catch (error) {
            console.error('Firebase auth check failed:', error);
            // If Firebase is unreachable, allow PIN login if set
            const pin = await AsyncStorage.getItem(STORAGE_KEYS.PIN);
            if (pin) {
              set({ 
                user: cachedUser, 
                isAuthenticated: true, 
                isLoading: false, 
                error: null 
              });
              // Load user-specific data
              await get().loadUserData(cachedUser.uid);
            } else {
              set({ 
                user: null, 
                isAuthenticated: false, 
                isLoading: false, 
                error: 'Google sign-in requires internet',
                currentUserData: null,
                expenses: [],
                categories: [],
                settings: DEFAULT_SETTINGS,
                budgets: [],
              });
            }
          }
        } else {
          // Local user - just restore from cache
          set({ 
            user: cachedUser, 
            isAuthenticated: true, 
            isLoading: false, 
            error: null 
          });
          // Load user-specific data
          await get().loadUserData(cachedUser.uid);
        }
      } else {
        set({ 
          user: null, 
          isAuthenticated: false, 
          isLoading: false, 
          error: null,
          currentUserData: null,
          expenses: [],
          categories: [],
          settings: DEFAULT_SETTINGS,
          budgets: [],
        });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      set({ 
        user: null, 
        isAuthenticated: false, 
        isLoading: false, 
        error: 'Failed to initialize authentication',
        currentUserData: null,
        expenses: [],
        categories: [],
        settings: DEFAULT_SETTINGS,
        budgets: [],
      });
    }
  },

  // Optional feature: Reminder and notification methods
  updateReminderSettings: async (settings) => {
    try {
      set({ isLoading: true, error: null });
      
      const currentSettings = get().settings;
      const updatedSettings = {
        ...currentSettings,
        reminderEnabled: settings.enabled ?? currentSettings.reminderEnabled,
        reminderTime: settings.time ?? currentSettings.reminderTime,
        reminderMessage: settings.message ?? currentSettings.reminderMessage,
      };

      set((state) => ({
        settings: updatedSettings,
        isLoading: false,
      }));

      // Save to storage
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updatedSettings));
      
      // Schedule or cancel reminder based on settings
      if (settings.enabled !== undefined) {
        if (settings.enabled) {
          await get().scheduleReminder();
        } else {
          await get().cancelReminder();
        }
      }

      get().trackEvent('reminder_settings_updated', settings);
      return true;
    } catch (error) {
      console.error('Update reminder settings error:', error);
      set({ error: 'Failed to update reminder settings', isLoading: false });
      return false;
    }
  },

  scheduleReminder: async () => {
    try {
      const { settings } = get();
      
      if (!settings.reminderEnabled || !settings.reminderTime) {
        return false;
      }

      // Cancel existing reminder
      await Notifications.cancelAllScheduledNotificationsAsync();

      // Parse time
      const [hours, minutes] = settings.reminderTime.split(':').map(Number);
      
      // Create notification content
      const notificationContent = {
        title: 'Traka Reminder',
        body: settings.reminderMessage || 'Don\'t forget to log your expenses today!',
        data: { 
          action: 'addExpense',
          deepLink: 'traka://add-expense'
        },
        sound: 'default',
      };

      // Schedule daily notification
      await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: {
          hour: hours,
          minute: minutes,
          repeats: true,
        } as any,
      });

      console.log('Daily reminder scheduled for', settings.reminderTime);
      return true;
    } catch (error) {
      console.error('Schedule reminder error:', error);
      return false;
    }
  },

  cancelReminder: async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('All reminders cancelled');
    } catch (error) {
      console.error('Cancel reminder error:', error);
    }
  },

  testNotification: async () => {
    try {
      const { settings } = get();
      
      const notificationContent = {
        title: 'Traka Test',
        body: settings.reminderMessage || 'This is a test notification!',
        data: { 
          action: 'addExpense',
          deepLink: 'traka://add-expense'
        },
        sound: 'default',
      };

      await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: { seconds: 1 } as any,
      });

      get().trackEvent('test_notification_sent');
      console.log('Test notification scheduled');
    } catch (error) {
      console.error('Test notification error:', error);
    }
  },

  // Demo transaction sync
  syncDemoTransactions: async () => {
    try {
      console.log('Starting demo transaction sync...');
      
      // Helper function to suggest category based on description
      const suggestCategory = (description: string): string => {
        const desc = description.toLowerCase();
        
        // Food & Drinks
        if (desc.includes('food') || desc.includes('restaurant') || desc.includes('cafe') || 
            desc.includes('kfc') || desc.includes('mcdonald') || desc.includes('pizza') ||
            desc.includes('jollof') || desc.includes('rice') || desc.includes('chicken')) {
          return 'Food & Drinks';
        }
        
        // Transportation
        if (desc.includes('uber') || desc.includes('bolt') || desc.includes('taxi') || 
            desc.includes('bus') || desc.includes('transport') || desc.includes('ride')) {
          return 'Transportation';
        }
        
        // Shopping
        if (desc.includes('jumia') || desc.includes('konga') || desc.includes('amazon') || 
            desc.includes('shop') || desc.includes('mall') || desc.includes('store')) {
          return 'Shopping';
        }
        
        // Entertainment
        if (desc.includes('netflix') || desc.includes('spotify') || desc.includes('movie') || 
            desc.includes('cinema') || desc.includes('game') || desc.includes('entertainment')) {
          return 'Entertainment';
        }
        
        // Bills & Utilities
        if (desc.includes('electricity') || desc.includes('water') || desc.includes('internet') || 
            desc.includes('phone') || desc.includes('utility') || desc.includes('bill')) {
          return 'Bills & Utilities';
        }
        
        // Healthcare
        if (desc.includes('hospital') || desc.includes('pharmacy') || desc.includes('doctor') || 
            desc.includes('medical') || desc.includes('health')) {
          return 'Healthcare';
        }
        
        // Education
        if (desc.includes('school') || desc.includes('university') || desc.includes('course') || 
            desc.includes('book') || desc.includes('education')) {
          return 'Education';
        }
        
        // Travel
        if (desc.includes('flight') || desc.includes('hotel') || desc.includes('travel') || 
            desc.includes('vacation') || desc.includes('trip')) {
          return 'Travel';
        }
        
        // Banking
        if (desc.includes('atm') || desc.includes('bank') || desc.includes('withdrawal') || 
            desc.includes('deposit') || desc.includes('transfer')) {
          return 'Other';
        }
        
        // Default to Other
        return 'Other';
      };

      // Helper function to map transaction to expense
      const mapTxnToExpense = (txn: any): Omit<Expense, "id" | "createdAt" | "updatedAt"> => {
        const state = get();
        
        // Find category by name - use transaction category if available, otherwise suggest from description
        const categoryName = txn.category || suggestCategory(txn.description || '');
        const category = state.categories.find(cat => 
          cat.name === categoryName
        ) || state.categories.find(cat => cat.name === 'Other') || state.categories[0];
        
        return {
          title: txn.description || 'Demo Transaction',
          amount: Math.abs(txn.amount),
          currency: txn.currency || 'NGN',
          categoryId: category.id,
          date: txn.posted_at.split('T')[0], // Extract date part
          notes: txn.note || txn.description,
          paymentMethod: 'transfer',
          tags: txn.category ? [txn.category] : undefined,
        };
      };

      // Step 1: Verify account
      console.log('Verifying account...');
      const verifyResult = await verifyAccount({
        bank_code: "058",
        account_number: "0123456789"
      });
      console.log('Account verified:', verifyResult.account_name);

      // Step 2: Fire sample transaction
      console.log('Firing sample transaction...');
      const sampleTransaction = await fireTransaction({
        bank_code: "058",
        account_number: "0123456789",
        amount: -7500,
        currency: "NGN",
        category: "shopping",
        note: "Demo order from sync"
      });
      console.log('Transaction fired:', sampleTransaction.id);

      // Step 3: Map transaction to expense and add to store
      console.log('Mapping transaction to expense...');
      const expenseData = mapTxnToExpense(sampleTransaction);
      const success = await get().addExpense(expenseData);
      
      if (success) {
        console.log('Demo transaction synced successfully!');
        get().trackEvent('demo_transaction_synced', { 
          transactionId: sampleTransaction.id,
          amount: sampleTransaction.amount,
          category: sampleTransaction.category 
        });
      } else {
        console.error('Failed to add demo transaction to store');
      }
      
    } catch (error) {
      console.error('Demo transaction sync failed:', error);
      get().trackEvent('demo_transaction_sync_failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    }
  },
}));

// Initialize WebSocket service and set up real-time transaction handling
let isWebSocketInitialized = false;
let processedTransactions = new Set<string>(); // Track processed transactions to prevent duplicate toasts
let toastFunctions: {
  showSuccess: (title: string, message?: string) => void;
  showError: (title: string, message?: string) => void;
  showInfo: (title: string, message?: string) => void;
} | null = null;

export const setToastFunctions = (toasts: {
  showSuccess: (title: string, message?: string) => void;
  showError: (title: string, message?: string) => void;
  showInfo: (title: string, message?: string) => void;
}) => {
  toastFunctions = toasts;
};

export const resetWebSocketInitialization = () => {
  // Remove existing listeners
  if (transactionHandler) {
    webSocketService.removeEventListener('transaction_created', transactionHandler);
    transactionHandler = null;
  }
  if (wsErrorHandler) {
    webSocketService.removeEventListener('error', wsErrorHandler);
    wsErrorHandler = null;
  }
  
  isWebSocketInitialized = false;
  processedTransactions.clear();
  console.log('🔄 WebSocket initialization reset');
};

// Store the handlers to prevent duplicate listeners
let transactionHandler: ((transactionData: TransactionCreatedData) => void) | null = null;
let wsErrorHandler: ((errorData: any) => void) | null = null;

export const initializeWebSocket = () => {
  if (isWebSocketInitialized) {
    console.log('🔌 WebSocket already initialized, skipping...');
    return;
  }
  
  console.log('🔌 Initializing WebSocket service...');
  
  // Remove any existing listeners first
  if (transactionHandler) {
    webSocketService.removeEventListener('transaction_created', transactionHandler);
  }
  if (wsErrorHandler) {
    webSocketService.removeEventListener('error', wsErrorHandler);
  }
  
  // Create a single transaction handler to prevent duplicates
  transactionHandler = (transactionData: TransactionCreatedData) => {
    console.log('💰 Real-time transaction received:', transactionData);
    
    // Check if we've already processed this transaction
    if (processedTransactions.has(transactionData.id)) {
      console.log('⚠️ Transaction already processed, skipping duplicate:', transactionData.id);
      return;
    }
    
    // Mark transaction as processed
    processedTransactions.add(transactionData.id);
    
    // Convert transaction to expense format
    const expenseData = mapTransactionToExpense(transactionData);
    
    // Add to store
    useStore.getState().addExpense(expenseData);
    
    console.log('✅ Real-time transaction added to expenses');
    
    // Show toast notification with 3-second delay
    if (toastFunctions) {
      setTimeout(() => {
        const amount = Math.abs(transactionData.amount);
        const currency = transactionData.currency || 'NGN';
        const recipient = transactionData.account_name || 'Verified Account';
        
        toastFunctions!.showSuccess(
          'New Transaction Received!',
          `Transfer of ${currency} ${amount.toLocaleString()} to ${recipient} has been added to your expenses`
        );
      }, 3000);
    }
  };

  // Create a single error handler to prevent duplicates
  wsErrorHandler = (errorData: any) => {
    console.error('❌ WebSocket error:', errorData);
    
    // Show error toast if available
    if (toastFunctions) {
      toastFunctions!.showError(
        'WebSocket Connection Error',
        'Failed to receive real-time updates. Please check your connection.'
      );
    }
  };
  
  // Add the listeners
  webSocketService.addEventListener('transaction_created', transactionHandler);
  webSocketService.addEventListener('error', wsErrorHandler);
  
  isWebSocketInitialized = true;
  console.log('✅ WebSocket service initialized');
};

// Helper function to map transaction to expense
const mapTransactionToExpense = (txn: TransactionCreatedData) => {
  const { categories } = useStore.getState();
  
  // Helper function to suggest category based on transaction category
  const suggestCategory = (txnCategory: string): string => {
    const categoryMap: { [key: string]: string } = {
      'shopping': 'Shopping',
      'food': 'Food & Dining',
      'transport': 'Transportation',
      'entertainment': 'Entertainment',
      'utilities': 'Utilities',
      'healthcare': 'Healthcare',
      'education': 'Education',
      'banking': 'Other',
      'other': 'Other',
    };
    return categoryMap[txnCategory] || 'Other';
  };

  const suggestedCategoryName = suggestCategory(txn.category || 'other');
  const category = categories.find(cat => 
    cat.name === suggestedCategoryName
  ) || categories.find(cat => cat.name === 'Other') || categories[0];

  return {
    title: `Transfer to ${txn.account_name}`,
    amount: Math.abs(txn.amount),
    currency: txn.currency || 'NGN',
    categoryId: category.id,
    date: txn.posted_at.split('T')[0],
    notes: txn.description || 'Real-time transaction',
    paymentMethod: 'transfer' as const,
    tags: [txn.category || 'other'],
  };
};
