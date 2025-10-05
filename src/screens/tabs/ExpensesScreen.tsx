import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  VirtualizedList, 
  TouchableOpacity, 
  TextInput,
  Alert,
  Dimensions,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Filter, 
  Download, 
  Search, 
  X, 
  Edit, 
  Trash2, 
  Plus, 
  Receipt, 
  Tag, 
  DollarSign, 
  Calendar,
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
  Pill,
  MoreHorizontal
} from 'lucide-react-native';
import { TabScreenNavigationProp } from '../../navigation';
import { useStore } from '../../store';
import { Expense, Category } from '../../types';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../../styles/globalStyles';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import VirtualizedExpenseList from '../../components/VirtualizedExpenseList';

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

type Props = {
  navigation: TabScreenNavigationProp;
};

interface GroupedExpense {
  date: string;
  expenses: Expense[];
  total: number;
}

interface SwipeableExpenseItemProps {
  expense: Expense;
  category: Category | undefined;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

// Analytics function placeholder - replace with actual analytics implementation
const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  console.log(`Analytics: ${eventName}`, properties);
};

// Custom hook for debounced search
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Swipeable expense item component
const SwipeableExpenseItem = ({ expense, category, onPress, onEdit, onDelete, theme }: SwipeableExpenseItemProps & { theme: any }) => {
  const translateX = new Animated.Value(0);
  const [isSwiped, setIsSwiped] = useState(false);

  const handleLongPress = () => {
    if (isSwiped) {
      resetSwipe();
    } else {
      showActions();
    }
  };

  const showActions = () => {
    Animated.spring(translateX, {
      toValue: -100,
      useNativeDriver: true,
    }).start();
    setIsSwiped(true);
  };

  const resetSwipe = () => {
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
    }).start();
    setIsSwiped(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  };

  return (
    <View style={styles.swipeContainer}>
      <Animated.View style={[styles.expenseCard, { backgroundColor: theme.colors.surface, transform: [{ translateX }] }]}>
        <TouchableOpacity 
          style={styles.cardContent}
          onPress={onPress}
          onLongPress={handleLongPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`${expense.title}, ${formatCurrency(expense.amount)}`}
          accessibilityHint="Double tap to view details, long press for actions"
        >
          <View style={styles.simpleCardContent}>
            <View style={[styles.categoryIconLarge, { backgroundColor: category?.color + '20' || theme.colors.accentLight }]}>
              {renderCategoryIcon(category?.icon, 24, category?.color || theme.colors.primary)}
            </View>
            <View style={styles.cardTextContent}>
              <Text style={[styles.expenseTitle, { color: theme.colors.text }]} numberOfLines={2}>
                {expense.title}
              </Text>
              <Text style={[styles.expensePrice, { color: theme.colors.error }]}>
                {formatCurrency(expense.amount)}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
      
      {/* Swipe Actions */}
      <View style={styles.swipeActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel="Edit expense"
        >
          <Edit size={20} color={theme.colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete expense"
        >
          <Trash2 size={20} color={theme.colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function ExpensesScreen({ navigation }: Props) {
  const { expenses, categories, filters, setFilters, deleteExpense } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 250);
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);

  // Initialize search query from filters on mount
  useEffect(() => {
    setSearchQuery(filters.search || '');
  }, []); // Only run on mount

  // Update filters when debounced search changes
  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      setFilters({ ...filters, search: debouncedSearch || undefined });
      if (debouncedSearch) {
        trackEvent('search_used', { query: debouncedSearch });
      }
    }
  }, [debouncedSearch, setFilters]); // Removed filters from dependencies to prevent infinite loop

  // Filter expenses based on current filters
  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      // Date range filter
      if (filters.from && new Date(expense.date) < new Date(filters.from)) return false;
      if (filters.to && new Date(expense.date) > new Date(filters.to)) return false;
      
      // Category filter
      if (filters.categoryIds && filters.categoryIds.length > 0) {
        if (!filters.categoryIds.includes(expense.categoryId)) return false;
      }
      
      // Amount range filter
      if (filters.minAmount && expense.amount < filters.minAmount) return false;
      if (filters.maxAmount && expense.amount > filters.maxAmount) return false;
      
      // Search filter
      if (filters.search && !expense.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
      
      return true;
    });
  }, [expenses, filters]);

  // Group expenses by date
  const groupedExpenses = useMemo(() => {
    const groups: { [key: string]: Expense[] } = {};
    
    filteredExpenses.forEach(expense => {
      const dateKey = new Date(expense.date).toDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(expense);
    });

    return Object.entries(groups)
      .map(([date, expenses]): GroupedExpense => ({
        date,
        expenses: expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        total: expenses.reduce((sum, expense) => sum + expense.amount, 0),
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filteredExpenses]);

  // Calculate totals
  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const expenseCount = filteredExpenses.length;

  const handleEditExpense = useCallback((expenseId: string) => {
    navigation.navigate('AddEditExpense', { expenseId });
  }, [navigation]);

  const handleDeleteExpense = useCallback((expense: Expense) => {
    Alert.alert(
      'Delete Expense',
      `Are you sure you want to delete "${expense.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteExpense(expense.id),
        },
      ]
    );
  }, [deleteExpense]);

  const handleExpensePress = useCallback((expenseId: string) => {
    navigation.navigate('ExpenseDetails', { expenseId });
  }, [navigation]);

  const handleFilterPress = useCallback(() => {
    navigation.navigate('Filter');
    trackEvent('filter_applied', { 
      hasFilters: Object.keys(filters).length > 0,
      filterCount: Object.keys(filters).length 
    });
  }, [navigation, filters]);

  const handleExportPress = useCallback(() => {
    navigation.navigate('ExportReport');
  }, [navigation]);

  const removeFilter = useCallback((filterType: keyof typeof filters) => {
    const newFilters = { ...filters };
    delete newFilters[filterType];
    setFilters(newFilters);
    trackEvent('filter_applied', { 
      action: 'remove',
      filterType,
      filterCount: Object.keys(newFilters).length 
    });
  }, [filters, setFilters]);

  // Render filter chips
  const renderFilterChips = () => {
    const chips = [];
    
    if (filters.search) {
      chips.push(
        <TouchableOpacity
          key="search"
          style={[styles.filterChip, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]}
          onPress={() => removeFilter('search')}
        >
          <Search size={14} color={theme.colors.primary} />
          <Text style={[styles.filterChipText, { color: theme.colors.primary }]}>Search: {filters.search}</Text>
          <X size={14} color={theme.colors.primary} />
        </TouchableOpacity>
      );
    }

    if (filters.categoryIds && filters.categoryIds.length > 0) {
      chips.push(
        <TouchableOpacity
          key="categories"
          style={[styles.filterChip, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]}
          onPress={() => removeFilter('categoryIds')}
        >
          <Tag size={14} color={theme.colors.primary} />
          <Text style={[styles.filterChipText, { color: theme.colors.primary }]}>
            Categories: {filters.categoryIds.length}
          </Text>
          <X size={14} color={theme.colors.primary} />
        </TouchableOpacity>
      );
    }

    if (filters.minAmount || filters.maxAmount) {
      chips.push(
        <TouchableOpacity
          key="amount"
          style={[styles.filterChip, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]}
          onPress={() => {
            removeFilter('minAmount');
            removeFilter('maxAmount');
          }}
        >
          <DollarSign size={14} color={theme.colors.primary} />
          <Text style={[styles.filterChipText, { color: theme.colors.primary }]}>
            Amount: {filters.minAmount || '0'} - {filters.maxAmount || '∞'}
          </Text>
          <X size={14} color={theme.colors.primary} />
        </TouchableOpacity>
      );
    }

    if (filters.from || filters.to) {
      chips.push(
        <TouchableOpacity
          key="date"
          style={[styles.filterChip, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]}
          onPress={() => {
            removeFilter('from');
            removeFilter('to');
          }}
        >
          <Calendar size={14} color={theme.colors.primary} />
          <Text style={[styles.filterChipText, { color: theme.colors.primary }]}>
            Date Range
          </Text>
          <X size={14} color={theme.colors.primary} />
        </TouchableOpacity>
      );
    }

    return chips;
  };

  const getItemCount = (data: GroupedExpense[]) => data.length;
  const getItem = (data: GroupedExpense[], index: number) => data[index];

  const renderGroup = ({ item }: { item: GroupedExpense }) => {
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
      }).format(amount);
    };

    const formatDate = (dateString: string) => {
      const date = new Date(dateString);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      } else {
        return date.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        });
      }
    };

    return (
      <View style={styles.dateGroup}>
        <View style={[styles.dateHeader, { backgroundColor: theme.colors.surface, borderLeftColor: theme.colors.primary }]}>
          <Text style={[styles.dateTitle, { color: theme.colors.text }]}>{formatDate(item.date)}</Text>
          <Text style={[styles.dateTotal, { color: theme.colors.textSecondary }]}>
            {formatCurrency(item.total)} • {item.expenses.length} expense{item.expenses.length !== 1 ? 's' : ''}
          </Text>
        </View>
        {item.expenses.map((expense) => {
          const category = categories.find(c => c.id === expense.categoryId);
          return (
            <SwipeableExpenseItem
              key={expense.id}
              expense={expense}
              category={category}
              onPress={() => handleExpensePress(expense.id)}
              onEdit={() => handleEditExpense(expense.id)}
              onDelete={() => handleDeleteExpense(expense)}
              theme={theme}
            />
          );
        })}
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={globalStyles.emptyState}>
      <Receipt size={64} color={theme.colors.textTertiary} style={globalStyles.emptyStateIcon} />
      <Text style={globalStyles.emptyStateTitle}>
        {Object.keys(filters).length > 0 ? 'No expenses match your filters' : 'No expenses yet'}
      </Text>
      <Text style={globalStyles.emptyStateDescription}>
        {Object.keys(filters).length > 0 
          ? 'Try adjusting your search or filters' 
          : 'Add your first expense to get started'
        }
      </Text>
      {Object.keys(filters).length > 0 && (
        <TouchableOpacity 
          style={globalStyles.buttonSecondary}
          onPress={() => {
            setFilters({});
            setSearchQuery('');
          }}
        >
          <Text style={globalStyles.buttonTextSecondary}>Clear Filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={globalStyles.screenContent}>
        {/* Header */}
        <View style={[globalStyles.screenHeader, styles.headerRow]}>
          <Text style={globalStyles.textTitle}>Expenses</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.headerPlusButton}
              onPress={handleFilterPress}
              accessibilityRole="button"
              accessibilityLabel="Filter expenses"
            >
              <Filter size={28} color={theme.colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerPlusButton}
              onPress={handleExportPress}
              accessibilityRole="button"
              accessibilityLabel="Export expenses"
            >
              <Download size={28} color={theme.colors.primary} />
            </TouchableOpacity>
            {/* <TouchableOpacity 
              style={styles.headerPlusButton}
              onPress={() => navigation.navigate('AddEditExpense')}
              accessibilityRole="button"
              accessibilityLabel="Add new expense"
            >
              <Plus size={32} color={theme.colors.success} />
            </TouchableOpacity> */}
          </View>
        </View>

        {/* Summary */}
        {filteredExpenses.length > 0 && (
          <View style={[styles.summaryContainer, { backgroundColor: theme.colors.surface, borderLeftColor: theme.colors.primary }]}>
            <Text style={[styles.summaryText, { color: theme.colors.text }]}>
              {expenseCount} expense{expenseCount !== 1 ? 's' : ''} • Total: {new Intl.NumberFormat('en-NG', {
                style: 'currency',
                currency: 'NGN',
              }).format(totalAmount)}
            </Text>
          </View>
        )}

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
          <Search size={20} color={theme.colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.colors.text }]}
            placeholder="Search expenses..."
            placeholderTextColor={theme.colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            accessibilityLabel="Search expenses"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity 
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <X size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Chips */}
        {Object.keys(filters).length > 0 && (
          <View style={styles.filterChipsContainer}>
            {renderFilterChips()}
          </View>
        )}

        

        {/* Expenses List */}
        <VirtualizedList
          data={groupedExpenses}
          renderItem={renderGroup}
          keyExtractor={(item) => item.date}
          getItemCount={getItemCount}
          getItem={getItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  
  // Header styles
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  headerActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  headerPlusButton: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.sm,
  },
  
  // Search bar styles
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: spacing.lg,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    ...shadows.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: typography.regular,
    marginLeft: spacing.sm,
    marginRight: spacing.xs,
  },
  
  // Filter chips styles
  filterChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    marginHorizontal: spacing.xs,
    fontFamily: typography.medium,
  },
  
  // Summary styles
  summaryContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.lg,
    borderLeftWidth: 20,
    ...shadows.sm,
  },
  summaryText: {
    fontSize: 18,
    fontFamily: typography.bold,
  },
  
  // List styles
  listContainer: {
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing['6xl'],
  },
  
  // Date group styles
  dateGroup: {
    marginBottom: spacing.xl,
  },
  dateHeader: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    marginHorizontal: spacing.sm,
    borderLeftWidth: 20,
  },
  dateTitle: {
    fontSize: 18,
    fontFamily: typography.bold,
  },
  dateTotal: {
    fontSize: 14,
    fontFamily: typography.medium,
    textAlign: 'right',
  },
  
  // Swipe container styles
  swipeContainer: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  swipeActions: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 100,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingRight: spacing.md,
  },
  actionButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
    borderRadius: 20,
  },
  
  // New expense card styles
  expenseCard: {
    borderRadius: borderRadius.xl,
    marginHorizontal: spacing.sm,
    ...shadows.md,
    elevation: 3,
  },
  cardContent: {
    padding: spacing.lg,
  },
  simpleCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIconLarge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  cardTextContent: {
    flex: 1,
    flexDirection: 'column',
  },
  expenseTitle: {
    fontSize: 16,
    fontFamily: typography.bold,
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  expensePrice: {
    fontSize: 14,
    fontFamily: typography.bold,
  },
  
  // Empty state styles
  emptyContainer: {
    alignItems: 'center',
    marginTop: spacing['6xl'],
    paddingHorizontal: spacing['5xl'],
  },
  emptyText: {
    fontSize: 20,
    fontFamily: typography.bold,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  clearFiltersButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    marginTop: spacing.lg,
  },
  clearFiltersText: {
    fontSize: 16,
    fontFamily: typography.bold,
  },
});
