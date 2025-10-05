/**
 * Demo Data Manager Component
 * 
 * A component that loads demo data into the current user's records
 * instead of creating a separate demo user.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { nanoid } from 'nanoid';
import { useStore } from '../store';
import { createGlobalStyles, typography, spacing, borderRadius, shadows } from '../styles/globalStyles';
import { useTheme } from '../contexts/ThemeContext';
import { Database, Trash2, CheckCircle, AlertCircle } from 'lucide-react-native';

// Demo data templates
const DEMO_CATEGORIES = [
  { name: "Food & Drinks", icon: "restaurant-outline", color: "#FF6B6B" },
  { name: "Transportation", icon: "car-outline", color: "#4ECDC4" },
  { name: "Shopping", icon: "bag-outline", color: "#45B7D1" },
  { name: "Entertainment", icon: "film-outline", color: "#96CEB4" },
  { name: "Bills & Utilities", icon: "receipt-outline", color: "#FFEAA7" },
  { name: "Healthcare", icon: "medical-outline", color: "#DDA0DD" },
  { name: "Education", icon: "school-outline", color: "#98D8C8" },
  { name: "Travel", icon: "airplane-outline", color: "#F7DC6F" },
  { name: "Other", icon: "ellipsis-horizontal-outline", color: "#BB8FCE" },
];

const EXPENSE_TEMPLATES = {
  'Food & Drinks': [
    { title: "Lunch at McDonald's", amount: 2500, paymentMethod: "card" },
    { title: "Coffee at Starbucks", amount: 1200, paymentMethod: "card" },
    { title: "Grocery shopping", amount: 15000, paymentMethod: "card" },
    { title: "Dinner at restaurant", amount: 8500, paymentMethod: "card" },
    { title: "Street food", amount: 800, paymentMethod: "cash" },
    { title: "Pizza delivery", amount: 4500, paymentMethod: "card" },
    { title: "Breakfast sandwich", amount: 1500, paymentMethod: "card" },
    { title: "Energy drink", amount: 300, paymentMethod: "cash" },
    { title: "Fruit smoothie", amount: 2000, paymentMethod: "card" },
    { title: "Office lunch", amount: 3000, paymentMethod: "card" },
  ],
  'Transportation': [
    { title: "Uber ride", amount: 1800, paymentMethod: "card" },
    { title: "Bolt ride", amount: 2200, paymentMethod: "card" },
    { title: "Bus fare", amount: 150, paymentMethod: "cash" },
    { title: "Taxi", amount: 3000, paymentMethod: "cash" },
    { title: "Fuel for car", amount: 15000, paymentMethod: "card" },
    { title: "Parking fee", amount: 500, paymentMethod: "cash" },
    { title: "Toll gate", amount: 200, paymentMethod: "cash" },
    { title: "Motorcycle taxi", amount: 400, paymentMethod: "cash" },
    { title: "Car maintenance", amount: 25000, paymentMethod: "card" },
    { title: "Public transport", amount: 300, paymentMethod: "cash" },
  ],
  'Shopping': [
    { title: "New shirt", amount: 8000, paymentMethod: "card" },
    { title: "Sneakers", amount: 25000, paymentMethod: "card" },
    { title: "Phone case", amount: 3000, paymentMethod: "card" },
    { title: "Books", amount: 12000, paymentMethod: "card" },
    { title: "Electronics", amount: 45000, paymentMethod: "card" },
    { title: "Cosmetics", amount: 5000, paymentMethod: "card" },
    { title: "Home decor", amount: 15000, paymentMethod: "card" },
    { title: "Gift for friend", amount: 6000, paymentMethod: "card" },
    { title: "Clothing accessories", amount: 4000, paymentMethod: "card" },
    { title: "Online shopping", amount: 18000, paymentMethod: "card" },
  ],
  'Entertainment': [
    { title: "Movie tickets", amount: 4000, paymentMethod: "card" },
    { title: "Netflix subscription", amount: 3600, paymentMethod: "card" },
    { title: "Spotify Premium", amount: 1200, paymentMethod: "card" },
    { title: "Video game", amount: 15000, paymentMethod: "card" },
    { title: "Concert tickets", amount: 25000, paymentMethod: "card" },
    { title: "Bowling", amount: 5000, paymentMethod: "card" },
    { title: "Arcade games", amount: 2000, paymentMethod: "cash" },
    { title: "Streaming service", amount: 2400, paymentMethod: "card" },
    { title: "Sports event", amount: 12000, paymentMethod: "card" },
    { title: "Gaming subscription", amount: 3000, paymentMethod: "card" },
  ],
  'Bills & Utilities': [
    { title: "Electricity bill", amount: 15000, paymentMethod: "card" },
    { title: "Water bill", amount: 3000, paymentMethod: "card" },
    { title: "Internet subscription", amount: 12000, paymentMethod: "card" },
    { title: "Phone bill", amount: 5000, paymentMethod: "card" },
    { title: "Cable TV", amount: 8000, paymentMethod: "card" },
    { title: "Gas bill", amount: 4000, paymentMethod: "card" },
    { title: "Rent", amount: 120000, paymentMethod: "transfer" },
    { title: "Insurance premium", amount: 25000, paymentMethod: "card" },
    { title: "Bank charges", amount: 1000, paymentMethod: "card" },
    { title: "Service charge", amount: 500, paymentMethod: "card" },
  ],
  'Healthcare': [
    { title: "Doctor consultation", amount: 15000, paymentMethod: "card" },
    { title: "Pharmacy", amount: 8000, paymentMethod: "card" },
    { title: "Dental checkup", amount: 25000, paymentMethod: "card" },
    { title: "Vitamins", amount: 5000, paymentMethod: "card" },
    { title: "Lab tests", amount: 12000, paymentMethod: "card" },
    { title: "Eye exam", amount: 10000, paymentMethod: "card" },
    { title: "Prescription drugs", amount: 6000, paymentMethod: "card" },
    { title: "Health insurance", amount: 30000, paymentMethod: "card" },
    { title: "First aid supplies", amount: 3000, paymentMethod: "card" },
    { title: "Medical equipment", amount: 15000, paymentMethod: "card" },
  ],
  'Education': [
    { title: "Online course", amount: 25000, paymentMethod: "card" },
    { title: "Textbooks", amount: 18000, paymentMethod: "card" },
    { title: "Tuition fee", amount: 150000, paymentMethod: "transfer" },
    { title: "School supplies", amount: 8000, paymentMethod: "card" },
    { title: "Exam registration", amount: 12000, paymentMethod: "card" },
    { title: "Workshop fee", amount: 15000, paymentMethod: "card" },
    { title: "Library membership", amount: 5000, paymentMethod: "card" },
    { title: "Educational software", amount: 10000, paymentMethod: "card" },
    { title: "Certification exam", amount: 35000, paymentMethod: "card" },
    { title: "Research materials", amount: 7000, paymentMethod: "card" },
  ],
  'Travel': [
    { title: "Flight ticket", amount: 85000, paymentMethod: "card" },
    { title: "Hotel booking", amount: 45000, paymentMethod: "card" },
    { title: "Travel insurance", amount: 12000, paymentMethod: "card" },
    { title: "Visa fee", amount: 25000, paymentMethod: "card" },
    { title: "Airport transfer", amount: 8000, paymentMethod: "card" },
    { title: "Travel guide", amount: 5000, paymentMethod: "card" },
    { title: "Souvenirs", amount: 15000, paymentMethod: "card" },
    { title: "Local tours", amount: 20000, paymentMethod: "card" },
    { title: "Travel adapter", amount: 3000, paymentMethod: "card" },
    { title: "Luggage", amount: 25000, paymentMethod: "card" },
  ],
  'Other': [
    { title: "ATM withdrawal fee", amount: 100, paymentMethod: "card" },
    { title: "Bank transfer fee", amount: 50, paymentMethod: "card" },
    { title: "Charity donation", amount: 5000, paymentMethod: "card" },
    { title: "Tips", amount: 1000, paymentMethod: "cash" },
    { title: "Lost item replacement", amount: 8000, paymentMethod: "card" },
    { title: "Emergency fund", amount: 20000, paymentMethod: "transfer" },
    { title: "Miscellaneous", amount: 3000, paymentMethod: "cash" },
    { title: "Service tip", amount: 2000, paymentMethod: "cash" },
    { title: "Unexpected expense", amount: 12000, paymentMethod: "card" },
    { title: "Refund processing", amount: -5000, paymentMethod: "card" },
  ],
};

// Helper functions
const getRandomDate = () => {
  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
  const randomTime = threeMonthsAgo.getTime() + Math.random() * (now.getTime() - threeMonthsAgo.getTime());
  return new Date(randomTime).toISOString();
};

const getRandomAmount = (baseAmount: number) => {
  const variation = 0.2;
  const minAmount = baseAmount * (1 - variation);
  const maxAmount = baseAmount * (1 + variation);
  return Math.round(minAmount + Math.random() * (maxAmount - minAmount));
};

const getRandomNotes = () => {
  const notes = [
    "Quick purchase",
    "Monthly expense", 
    "Work related",
    "Personal use",
    "Emergency purchase",
    "Regular expense",
    "One-time purchase",
    "Subscription renewal",
    "Gift purchase",
    "Replacement item",
  ];
  return Math.random() < 0.3 ? notes[Math.floor(Math.random() * notes.length)] : undefined;
};

const getRandomTags = (categoryName: string) => {
  const tagMap: Record<string, string[]> = {
    'Food & Drinks': ['lunch', 'dinner', 'snacks', 'coffee', 'groceries'],
    'Transportation': ['work', 'personal', 'urgent', 'regular'],
    'Shopping': ['clothing', 'electronics', 'gifts', 'online'],
    'Entertainment': ['movies', 'music', 'games', 'subscription'],
    'Bills & Utilities': ['monthly', 'recurring', 'essential'],
    'Healthcare': ['medical', 'prescription', 'checkup', 'emergency'],
    'Education': ['course', 'books', 'tuition', 'certification'],
    'Travel': ['vacation', 'business', 'domestic', 'international'],
    'Other': ['misc', 'unexpected', 'emergency', 'refund'],
  };
  
  const availableTags = tagMap[categoryName] || ['general'];
  const numTags = Math.floor(Math.random() * 3) + 1;
  const selectedTags: string[] = [];
  
  for (let i = 0; i < numTags; i++) {
    const tag = availableTags[Math.floor(Math.random() * availableTags.length)];
    if (!selectedTags.includes(tag)) {
      selectedTags.push(tag);
    }
  }
  
  return selectedTags.length > 0 ? selectedTags : undefined;
};

interface DemoDataManagerProps {
  onDataLoaded?: () => void;
  onDataCleared?: () => void;
}

const DemoDataManager: React.FC<DemoDataManagerProps> = ({ onDataLoaded, onDataCleared }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const { 
    user, 
    addExpense, 
    addCategory, 
    addBudget, 
    clearAllData,
    expenses,
    categories,
    budgets 
  } = useStore();

  const loadDemoData = async () => {
    if (!user) {
      Alert.alert('Error', 'Please sign in first to load demo data');
      return;
    }

    try {
      setIsLoading(true);

      // First, add demo categories if they don't exist
      const existingCategoryNames = categories.map(cat => cat.name);
      const newCategories = DEMO_CATEGORIES.filter(
        cat => !existingCategoryNames.includes(cat.name)
      );

      for (const category of newCategories) {
        await addCategory({
          name: category.name,
          icon: category.icon,
          color: category.color,
          isDefault: false,
        });
      }

      // Generate and add demo expenses
      const totalExpenses = 100 + Math.floor(Math.random() * 50); // 100-150 expenses
      let addedExpenses = 0;

      for (let i = 0; i < totalExpenses; i++) {
        const categoryNames = Object.keys(EXPENSE_TEMPLATES);
        const randomCategoryName = categoryNames[Math.floor(Math.random() * categoryNames.length)];
        const templates = EXPENSE_TEMPLATES[randomCategoryName];
        const template = templates[Math.floor(Math.random() * templates.length)];
        
        // Find the category ID for this category name
        const category = categories.find(cat => cat.name === randomCategoryName) || 
                       newCategories.find(cat => cat.name === randomCategoryName);
        
        if (category) {
          const success = await addExpense({
            title: template.title,
            amount: getRandomAmount(template.amount),
            currency: 'NGN',
            categoryId: category.id,
            date: getRandomDate(),
            notes: getRandomNotes(),
            paymentMethod: template.paymentMethod,
            tags: getRandomTags(randomCategoryName),
          });
          
          if (success) {
            addedExpenses++;
          }
        }
      }

      // Add demo budgets
      const foodCategory = categories.find(cat => cat.name === 'Food & Drinks') || 
                          newCategories.find(cat => cat.name === 'Food & Drinks');
      const transportCategory = categories.find(cat => cat.name === 'Transportation') || 
                               newCategories.find(cat => cat.name === 'Transportation');

      if (foodCategory) {
        await addBudget({
          period: 'monthly',
          amount: 50000,
          categoryId: foodCategory.id,
          startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(),
          endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString(),
        });
      }

      if (transportCategory) {
        await addBudget({
          period: 'monthly',
          amount: 30000,
          categoryId: transportCategory.id,
          startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(),
          endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString(),
        });
      }

      Alert.alert(
        'Demo Data Loaded!',
        `✅ Added ${addedExpenses} expenses\n✅ Added ${newCategories.length} categories\n✅ Added 2 budgets\n\nYour data has been updated!`,
        [{ text: 'OK' }]
      );

      onDataLoaded?.();
    } catch (error) {
      console.error('Error loading demo data:', error);
      Alert.alert('Error', 'Failed to load demo data');
    } finally {
      setIsLoading(false);
    }
  };

  const clearAllUserData = async () => {
    if (!user) {
      Alert.alert('Error', 'Please sign in first to clear data');
      return;
    }

    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your expenses, categories, and budgets. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All Data',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);
              await clearAllData();
              
              Alert.alert(
                'Data Cleared!',
                'All your data has been removed.',
                [{ text: 'OK' }]
              );
              
              onDataCleared?.();
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('Error', 'Failed to clear data');
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  };

  const hasData = expenses.length > 0 || categories.length > 0 || budgets.length > 0;

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.borderLight }]}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Demo Data Manager</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {user ? `Manage data for ${user.email}` : 'Please sign in to manage data'}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Current Data:</Text>
          <View style={[styles.dataStats, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>{expenses.length}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Expenses</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>{categories.length}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Categories</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>{budgets.length}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Budgets</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Load Demo Data:</Text>
          <Text style={[styles.listItem, { color: theme.colors.textSecondary }]}>• 100-150 realistic expenses</Text>
          <Text style={[styles.listItem, { color: theme.colors.textSecondary }]}>• 9 expense categories</Text>
          <Text style={[styles.listItem, { color: theme.colors.textSecondary }]}>• 2 sample budgets</Text>
          <Text style={[styles.listItem, { color: theme.colors.textSecondary }]}>• 3 months of data</Text>
          <Text style={[styles.listItem, { color: theme.colors.textSecondary }]}>• Nigerian Naira amounts</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.loadButton, { backgroundColor: theme.colors.primary }]}
            onPress={loadDemoData}
            disabled={isLoading || !user}
          >
            {isLoading ? (
              <ActivityIndicator color={theme.colors.white} />
            ) : (
              <>
                <Database size={20} color={theme.colors.white} />
                <Text style={[styles.buttonText, { color: theme.colors.white }]}>Load Demo Data</Text>
              </>
            )}
          </TouchableOpacity>

          {hasData && (
            <TouchableOpacity
              style={[styles.button, styles.clearButton, { backgroundColor: theme.colors.error }]}
              onPress={clearAllUserData}
              disabled={isLoading || !user}
            >
              {isLoading ? (
                <ActivityIndicator color={theme.colors.white} />
              ) : (
                <>
                  <Trash2 size={20} color={theme.colors.white} />
                  <Text style={[styles.buttonText, { color: theme.colors.white }]}>Clear All Data</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {!user && (
          <View style={[styles.warning, { backgroundColor: theme.colors.warning + '20' }]}>
            <AlertCircle size={20} color={theme.colors.warning} />
            <Text style={[styles.warningText, { color: theme.colors.warning }]}>
              Please sign in to load or clear demo data
            </Text>
          </View>
        )}

        <View style={[styles.note, { backgroundColor: theme.colors.surface, borderLeftColor: theme.colors.primary }]}>
          <Text style={[styles.noteText, { color: theme.colors.textSecondary }]}>
            Demo data will be added to your current account. This is perfect for testing the app's features.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: spacing['2xl'],
    paddingTop: spacing['3xl'],
    borderBottomWidth: 1,
  },
  title: {
    fontSize: typography['2xl'],
    fontFamily: typography.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.base,
    fontFamily: typography.regular,
  },
  content: {
    padding: spacing['2xl'],
  },
  section: {
    marginBottom: spacing['2xl'],
  },
  sectionTitle: {
    fontSize: typography.lg,
    fontFamily: typography.bold,
    marginBottom: spacing.md,
  },
  dataStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: typography['2xl'],
    fontFamily: typography.bold,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sm,
    fontFamily: typography.regular,
  },
  listItem: {
    fontSize: typography.base,
    marginBottom: spacing.sm,
    paddingLeft: spacing.sm,
    fontFamily: typography.regular,
  },
  buttonContainer: {
    gap: spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing['2xl'],
    borderRadius: borderRadius.lg,
    minHeight: 56,
    gap: spacing.sm,
  },
  loadButton: {
    ...shadows.sm,
  },
  clearButton: {
    ...shadows.sm,
  },
  buttonText: {
    fontSize: typography.base,
    fontFamily: typography.bold,
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  warningText: {
    fontSize: typography.base,
    fontFamily: typography.medium,
    flex: 1,
  },
  note: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderLeftWidth: 4,
  },
  noteText: {
    fontSize: typography.sm,
    fontFamily: typography.regular,
    lineHeight: 20,
  },
});

export default DemoDataManager;
