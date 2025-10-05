import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  DollarSign, 
  Receipt, 
  Plus, 
  MoreHorizontal, 
  ChevronRight,
  Utensils, 
  Car, 
  ShoppingBag, 
  Film, 
  FileText, 
  Heart, 
  GraduationCap, 
  Plane, 
  Coffee,
  Home,
  Gamepad2,
  Phone,
  Wifi,
  Zap,
  Briefcase,
  Gift,
  Camera,
  Music,
  Book,
  Dumbbell,
  Shirt,
  Pill
} from 'lucide-react-native';
import { TabScreenNavigationProp } from '../../navigation';
import { useStore } from '../../store';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../../styles/globalStyles';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import SkeletonHomeScreen from '../../components/SkeletonLoader';

type Props = {
  navigation: TabScreenNavigationProp;
};

// Function to render the appropriate Lucide icon for a category
const renderCategoryIcon = (iconName?: string, size: number = 20, color: string = '#2D5A3D') => {
  
  const iconProps = { size, color };
  
  switch (iconName) {
    // Original Ionicons names (from store defaults)
    case 'restaurant-outline':
      return <Utensils {...iconProps} />;
    case 'car-outline':
      return <Car {...iconProps} />;
    case 'bag-outline':
      return <ShoppingBag {...iconProps} />;
    case 'film-outline':
      return <Film {...iconProps} />;
    case 'receipt-outline':
      return <FileText {...iconProps} />;
    case 'medical-outline':
      return <Heart {...iconProps} />;
    case 'school-outline':
      return <GraduationCap {...iconProps} />;
    case 'airplane-outline':
      return <Plane {...iconProps} />;
    case 'ellipsis-horizontal-outline':
    case 'ellipsis-horizontal':
    case 'MoreHorizontal':
      return <MoreHorizontal {...iconProps} />;
    
    // Alternative naming patterns (what's actually in your data)
    case 'shopping-bag':
      return <ShoppingBag {...iconProps} />;
    case 'car':
      return <Car {...iconProps} />;
    case 'food':
    case 'restaurant':
      return <Utensils {...iconProps} />;
    case 'transportation':
    case 'transport':
      return <Car {...iconProps} />;
    case 'shopping':
      return <ShoppingBag {...iconProps} />;
    case 'entertainment':
    case 'movie':
      return <Film {...iconProps} />;
    case 'bills':
    case 'utilities':
    case 'receipt':
      return <FileText {...iconProps} />;
    case 'healthcare':
    case 'medical':
    case 'medical-bag':
      return <Heart {...iconProps} />;
    case 'education':
    case 'school':
      return <GraduationCap {...iconProps} />;
    case 'travel':
    case 'airplane':
      return <Plane {...iconProps} />;
    case 'other':
      return <MoreHorizontal {...iconProps} />;
    
    // Additional common patterns
    case 'coffee-outline':
      return <Coffee {...iconProps} />;
    case 'home-outline':
      return <Home {...iconProps} />;
    case 'game-controller-outline':
      return <Gamepad2 {...iconProps} />;
    case 'call-outline':
      return <Phone {...iconProps} />;
    case 'wifi-outline':
      return <Wifi {...iconProps} />;
    case 'flash-outline':
      return <Zap {...iconProps} />;
    case 'briefcase-outline':
      return <Briefcase {...iconProps} />;
    case 'gift-outline':
      return <Gift {...iconProps} />;
    case 'camera-outline':
      return <Camera {...iconProps} />;
    case 'musical-notes-outline':
      return <Music {...iconProps} />;
    case 'book-outline':
      return <Book {...iconProps} />;
    case 'fitness-outline':
      return <Dumbbell {...iconProps} />;
    case 'shirt-outline':
      return <Shirt {...iconProps} />;
    case 'pills-outline':
      return <Pill {...iconProps} />;
    default:
      return <MoreHorizontal {...iconProps} />;
  }
};

export default function HomeScreen({ navigation }: Props) {
  const { expenses, categories, settings, isLoading } = useStore();
  const { showError } = useToast();
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const recentExpenses = expenses.slice(-7).reverse();


  if (isLoading) {
    return <SkeletonHomeScreen />;
  }

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={globalStyles.screenContent}>
        <View style={[globalStyles.screenHeader, styles.headerRow]}>
          <Text style={globalStyles.textTitle}>Dashboard</Text>
          <TouchableOpacity 
            style={styles.headerPlusButton}
            onPress={() => navigation.navigate('AddEditExpense')}
            accessibilityRole="button"
            accessibilityLabel="Add new expense"
          >
            <Plus size={32} color={theme.colors.success} />
          </TouchableOpacity>
        </View>
        
        <View style={styles.statsContainer}>
          <View style={[globalStyles.cardPrimary, styles.statCardVertical]}>
            <Text style={[styles.statValueBold, { color: theme.colors.text }]}>{formatCurrency(totalExpenses, settings)}</Text>
            <View style={styles.statBottomRow}>
              <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.primary + '20' }]}>
                <DollarSign size={20} color={theme.colors.primary} />
              </View>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Total Expenses</Text>
            </View>
          </View>
          
          <View style={[globalStyles.cardPrimary, styles.statCardVertical]}>
            <Text style={[styles.statValueBold, { color: theme.colors.text }]}>{expenses.length}</Text>
            <View style={styles.statBottomRow}>
              <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.success + '20' }]}>
                <Receipt size={20} color={theme.colors.success} />
              </View>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Transactions</Text>
            </View>
          </View>
        </View>
            <View style={styles.recentExpensesHeader}>
              <View style={styles.recentExpensesTitleContainer}>
                <Text style={globalStyles.sectionTitleNew}>Recent Expenses</Text>
                <Text style={[styles.recentExpensesSubtitle, { color: theme.colors.textSecondary }]}>
                  {expenses.length} expenses, {new Set(recentExpenses.map(e => e.categoryId)).size} categories
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.seeAllButton}
                onPress={() => navigation.navigate('Expenses')}
                accessibilityLabel="View all expenses"
                accessibilityRole="button"
              >
                <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>See All</Text>
                <ChevronRight size={14} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>
        <ScrollView style={styles.expensesScrollView}>
          <View style={globalStyles.sectionContainer}>
          
            {recentExpenses.length > 0 ? (
              recentExpenses.map((expense) => {
                const category = categories.find(c => c.id === expense.categoryId);
                return (
                  <TouchableOpacity 
                    key={expense.id} 
                    style={globalStyles.listItemExpense}
                    onPress={() => navigation.navigate('ExpenseDetails', { expenseId: expense.id })}
                    accessibilityRole="button"
                    accessibilityLabel={`${expense.title}, ${formatCurrency(expense.amount, settings)}, ${category?.name || 'Unknown category'}`}
                  >
                    <View style={[globalStyles.iconContainerLarge, { backgroundColor: category?.color + '20' || theme.colors.accentLight }]}>
                      {renderCategoryIcon(category?.icon, 20, category?.color || theme.colors.primary)}
                    </View>
                    <View style={globalStyles.listItemContent}>
                      <Text style={globalStyles.listItemTitle}>{expense.title}</Text>
                      <Text style={globalStyles.listItemSubtitle}>{category?.name || 'Unknown'}</Text>
                    </View>
                    <Text style={[styles.expenseAmount, { color: theme.colors.primary }]}>{formatCurrency(expense.amount, settings)}</Text>
                  </TouchableOpacity>
                );
              })
            ) : (
              <View style={globalStyles.emptyState}>
                <Receipt size={48} color={theme.colors.textTertiary} style={globalStyles.emptyStateIcon} />
                <Text style={globalStyles.emptyStateTitle}>No expenses yet</Text>
                <Text style={globalStyles.emptyStateDescription}>
                  Start tracking your expenses to see them here
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  expensesScrollView: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerPlusButton: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.sm,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  statCardVertical: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  statContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  statValue: {
    fontSize: 20,
    fontFamily: typography.bold,
    color: '#1A1A1A',
    marginBottom: spacing.xs,
  },
  statValueBold: {
    fontSize: 24,
    fontFamily: typography.bold,
    color: '#1A1A1A',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  statBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statLabel: {
    fontSize: 13,
    fontFamily: typography.regular,
    color: '#4A4A4A',
  },
  expenseAmount: {
    fontSize: 16,
    fontFamily: typography.bold,
    color: '#2D5A3D',
  },
  recentExpensesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  recentExpensesTitleContainer: {
    flex: 1,
  },
  recentExpensesSubtitle: {
    fontSize: 12,
    color: '#4A4A4A',
    fontFamily: typography.regular,
    marginTop: spacing.xs,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    // backgroundColor: theme.colors.primary + '10',
    borderRadius: borderRadius.full,
    marginLeft: spacing.sm,
  },
  seeAllText: {
    fontSize: 12,
    color: '#2D5A3D',
    fontFamily: typography.medium,
    marginRight: spacing.xs,
  },
});
