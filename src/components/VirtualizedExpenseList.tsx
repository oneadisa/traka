import React, { useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ListRenderItem } from 'react-native';
import { FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Expense, Category } from '../types';
import { globalStyles, colors, spacing, borderRadius, typography } from '../styles/globalStyles';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Settings } from '../types';

interface VirtualizedExpenseListProps {
  expenses: Expense[];
  categories: Category[];
  settings: Settings;
  onExpensePress: (expenseId: string) => void;
  onLoadMore?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  ListEmptyComponent?: React.ComponentType<any>;
  ListHeaderComponent?: React.ComponentType<any>;
  ListFooterComponent?: React.ComponentType<any>;
}

interface ExpenseItemProps {
  expense: Expense;
  category: Category | undefined;
  settings: Settings;
  onPress: (expenseId: string) => void;
}

const ExpenseItem: React.FC<ExpenseItemProps> = React.memo(({ 
  expense, 
  category, 
  settings, 
  onPress 
}) => {
  const handlePress = useCallback(() => {
    onPress(expense.id);
  }, [expense.id, onPress]);

  return (
    <TouchableOpacity
      style={[globalStyles.listItem, styles.expenseItem]}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${expense.title}, ${formatCurrency(expense.amount, settings)}, ${category?.name || 'Unknown category'}`}
    >
      <View style={styles.expenseIcon}>
        <Ionicons 
          name={category?.icon as any || 'receipt-outline'} 
          size={20} 
          color={category?.color || colors.textMuted} 
        />
      </View>
      
      <View style={globalStyles.listItemContent}>
        <Text style={globalStyles.listItemTitle} numberOfLines={1}>
          {expense.title}
        </Text>
        <Text style={globalStyles.listItemSubtitle} numberOfLines={1}>
          {category?.name || 'Unknown'} • {formatDate(new Date(expense.date), settings, 'short')}
        </Text>
        {expense.notes && (
          <Text style={styles.expenseNotes} numberOfLines={1}>
            {expense.notes}
          </Text>
        )}
      </View>
      
      <View style={styles.expenseAmountContainer}>
        <Text style={styles.expenseAmount}>
          {formatCurrency(expense.amount, settings)}
        </Text>
        {expense.paymentMethod && (
          <Text style={styles.paymentMethod}>
            {expense.paymentMethod}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
});

const VirtualizedExpenseList: React.FC<VirtualizedExpenseListProps> = ({
  expenses,
  categories,
  settings,
  onExpensePress,
  onLoadMore,
  refreshing = false,
  onRefresh,
  ListEmptyComponent,
  ListHeaderComponent,
  ListFooterComponent,
}) => {
  // Memoize the categories map for better performance
  const categoriesMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach(category => {
      map.set(category.id, category);
    });
    return map;
  }, [categories]);

  // Memoize the render item function
  const renderItem: ListRenderItem<Expense> = useCallback(({ item }) => {
    const category = categoriesMap.get(item.categoryId);
    
    return (
      <ExpenseItem
        expense={item}
        category={category}
        settings={settings}
        onPress={onExpensePress}
      />
    );
  }, [categoriesMap, settings, onExpensePress]);

  // Memoize the key extractor
  const keyExtractor = useCallback((item: Expense) => item.id, []);

  // Memoize the getItemLayout for better performance (if items have consistent height)
  const getItemLayout = useCallback((data: any, index: number) => ({
    length: 80, // Approximate height of each item
    offset: 80 * index,
    index,
  }), []);

  // Memoize the empty component
  const EmptyComponent = useMemo(() => {
    if (ListEmptyComponent) {
      return ListEmptyComponent;
    }
    
    return () => (
      <View style={globalStyles.emptyState}>
        <Ionicons name="receipt-outline" size={48} color={colors.textMuted} style={globalStyles.emptyStateIcon} />
        <Text style={globalStyles.emptyStateTitle}>No expenses found</Text>
        <Text style={globalStyles.emptyStateDescription}>
          Start tracking your expenses to see them here
        </Text>
      </View>
    );
  }, [ListEmptyComponent]);

  return (
    <FlatList
      data={expenses}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.5}
      refreshing={refreshing}
      onRefresh={onRefresh}
      ListEmptyComponent={EmptyComponent}
      ListHeaderComponent={ListHeaderComponent}
      ListFooterComponent={ListFooterComponent}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      windowSize={10}
      initialNumToRender={10}
      // Performance optimizations
      legacyImplementation={false}
      disableVirtualization={false}
    />
  );
};

const styles = StyleSheet.create({
  listContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  expenseItem: {
    marginBottom: spacing.sm,
  },
  expenseIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  expenseAmountContainer: {
    alignItems: 'flex-end',
  },
  expenseAmount: {
    fontSize: 16,
    fontFamily: typography.bold,
    color: colors.accent,
    marginBottom: spacing.xs,
  },
  paymentMethod: {
    fontSize: 12,
    color: colors.textMuted,
    textTransform: 'capitalize',
  },
  expenseNotes: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
});

export default VirtualizedExpenseList;
