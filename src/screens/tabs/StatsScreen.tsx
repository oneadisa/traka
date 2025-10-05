import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Dimensions,
  Alert,
  Platform,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart, PieChart, LineChart } from 'react-native-gifted-charts';
import { 
  DollarSign, 
  Calendar, 
  Receipt, 
  BarChart3, 
  TrendingUp, 
  PieChart as PieChartIcon, 
  Plus,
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
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, differenceInDays, eachDayOfInterval, eachWeekOfInterval } from 'date-fns';
import { TabScreenNavigationProp } from '../../navigation';
import { useStore } from '../../store';
import { Expense, Category } from '../../types';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../../styles/globalStyles';
import { formatCurrency, formatDate, formatPercentage } from '../../utils/formatters';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import SkeletonStatsScreen from '../../components/SkeletonLoader';

const { width: screenWidth } = Dimensions.get('window');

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

type TimePeriod = 'week' | 'month' | 'custom';
type ChartType = 'bar' | 'line';

// Analytics function placeholder - replace with actual analytics implementation
const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  console.log(`Analytics: ${eventName}`, properties);
};

export default function StatsScreen({ navigation }: Props) {
  const { expenses, categories, settings, setFilters, isLoading } = useStore();
  const { showError } = useToast();
  const { theme, isDark } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('week');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [customStartDate, setCustomStartDate] = useState<Date>(new Date());
  const [customEndDate, setCustomEndDate] = useState<Date>(new Date());
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  // Analytics tracking
  useEffect(() => {
    trackEvent('stats_viewed', {
      timestamp: new Date().toISOString(),
      period: selectedPeriod,
      chartType,
      hasExpenses: expenses.length > 0,
    });
  }, [selectedPeriod, chartType, expenses.length]);

  // Calculate date ranges
  const getDateRange = useCallback((period: TimePeriod) => {
    const now = new Date();
    let start: Date;
    let end: Date;
    
    if (period === 'week') {
      start = startOfWeek(now, { weekStartsOn: 1 }); // Monday
      end = endOfWeek(now, { weekStartsOn: 1 });
    } else if (period === 'month') {
      start = startOfMonth(now);
      end = endOfMonth(now);
    } else {
      // Custom period
      start = new Date(customStartDate);
      start.setHours(0, 0, 0, 0);
      end = new Date(customEndDate);
      end.setHours(23, 59, 59, 999);
    }
    
    return { start, end };
  }, [customStartDate, customEndDate]);

  // Filter expenses by selected period and category
  const filteredExpenses = useMemo(() => {
    const { start, end } = getDateRange(selectedPeriod);
    let filtered = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= start && expenseDate <= end;
    });

    // Filter by selected category if any
    if (selectedCategory) {
      filtered = filtered.filter(expense => expense.categoryId === selectedCategory);
    }

    return filtered;
  }, [expenses, selectedPeriod, getDateRange, selectedCategory]);

  // Calculate totals and averages
  const totalAmount = useMemo(() => 
    filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0), 
    [filteredExpenses]
  );
  
  const transactionCount = filteredExpenses.length;
  
  const averagePerDay = useMemo(() => {
    const { start, end } = getDateRange(selectedPeriod);
    const days = differenceInDays(end, start) + 1;
    return days > 0 ? totalAmount / days : 0;
  }, [totalAmount, getDateRange, selectedPeriod]);
  
  const averagePerTransaction = transactionCount > 0 ? totalAmount / transactionCount : 0;
  
  // Calculate expenses by category
  const expensesByCategory = useMemo(() => {
    const categoryData = categories.map(category => {
      const categoryExpenses = filteredExpenses.filter(expense => expense.categoryId === category.id);
      const total = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      const percentage = totalAmount > 0 ? (total / totalAmount) * 100 : 0;
      
      return {
        category,
        total,
        percentage,
        count: categoryExpenses.length,
      };
    });

    // For custom period, show all categories (including those with 0 expenses)
    // For other periods, only show categories with expenses
    if (selectedPeriod === 'custom') {
      return categoryData.sort((a, b) => b.total - a.total);
    } else {
      return categoryData.filter(item => item.total > 0).sort((a, b) => b.total - a.total);
    }
  }, [categories, filteredExpenses, totalAmount, selectedPeriod]);

  // Get all categories and largest expenses
  const topCategories = expensesByCategory;
  
  const largestExpenses = useMemo(() => {
    return filteredExpenses
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [filteredExpenses]);

  // Calculate rounded max value for y-axis
  const getRoundedMaxValue = useCallback((values: number[]) => {
    const maxValue = Math.max(...values, 1);
    if (maxValue <= 0) return 1000;
    
    // Round up to the next nice number
    const magnitude = Math.pow(10, Math.floor(Math.log10(maxValue)));
    const normalized = maxValue / magnitude;
    
    let rounded;
    if (normalized <= 1) rounded = 1;
    else if (normalized <= 2) rounded = 2;
    else if (normalized <= 5) rounded = 5;
    else rounded = 10;
    
    return rounded * magnitude * 1.2; // Add 20% padding
  }, []);

  // Prepare trend chart data
  const chartData = useMemo(() => {
    const { start, end } = getDateRange(selectedPeriod);
    
    if (selectedPeriod === 'week') {
      // Daily data for the week
      const days = eachDayOfInterval({ start, end });
      return days.map((date, index) => {
        const dayExpenses = filteredExpenses.filter(expense => {
          const expenseDate = new Date(expense.date);
          return expenseDate.toDateString() === date.toDateString();
        });
        const total = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        
        return {
          value: total,
          label: format(date, 'EEE'),
          frontColor: theme.colors.primary,
          dataPointText: formatCurrency(total, settings),
        };
      });
    } else if (selectedPeriod === 'month') {
      // Weekly data for the month
      const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 });
      return weeks.map((weekStart, index) => {
        const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
        const weekExpenses = filteredExpenses.filter(expense => {
          const expenseDate = new Date(expense.date);
          return expenseDate >= weekStart && expenseDate <= weekEnd;
        });
        const total = weekExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        
        return {
          value: total,
          label: `W${index + 1}`,
          frontColor: theme.colors.accent,
          dataPointText: formatCurrency(total, settings),
        };
      });
    } else {
      // Custom period - daily data
      const days = eachDayOfInterval({ start, end });
      return days.map((date) => {
        const dayExpenses = filteredExpenses.filter(expense => {
          const expenseDate = new Date(expense.date);
          return expenseDate.toDateString() === date.toDateString();
        });
        const total = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        
        return {
          value: total,
          label: format(date, 'MMM dd'),
          frontColor: theme.colors.success,
          dataPointText: formatCurrency(total, settings),
        };
      });
    }
  }, [filteredExpenses, selectedPeriod, getDateRange]);

  // Calculate rounded max value for charts
  const chartMaxValue = useMemo(() => {
    const values = chartData.map(item => item.value);
    return getRoundedMaxValue(values);
  }, [chartData, getRoundedMaxValue]);

  // Prepare pie chart data
  const pieData = useMemo(() => {
    // Only show categories with expenses in the pie chart
    const categoriesWithExpenses = topCategories.filter(item => item.total > 0);
    
    // Define theme-aware colors for pie chart segments
    const themeColors = [
      theme.colors.primary,
      theme.colors.accent,
      theme.colors.success,
      theme.colors.warning,
      theme.colors.error,
      theme.colors.info,
    ];
    
    return categoriesWithExpenses.map((item, index) => ({
      value: item.percentage,
      color: item.category.color || themeColors[index % themeColors.length],
      text: formatPercentage(item.percentage, 1),
      categoryId: item.category.id,
    }));
  }, [topCategories, theme.colors]);

  // Handler functions
  const handlePeriodToggle = useCallback((period: TimePeriod) => {
    setSelectedPeriod(period);
  }, []);

  const handleChartTypeToggle = useCallback((type: ChartType) => {
    setChartType(type);
  }, []);

  const handleCategorySelect = useCallback((categoryId: string | null) => {
    setSelectedCategory(categoryId);
    if (categoryId) {
      trackEvent('stats_slice_tapped', {
        categoryId,
        categoryName: categories.find(c => c.id === categoryId)?.name,
      });
    }
  }, [categories]);


  const handleExpensePress = useCallback((expenseId: string) => {
    navigation.navigate('ExpenseDetails', { expenseId });
  }, [navigation]);

  const handleSeeAllPress = useCallback(() => {
    navigation.navigate('Expenses');
  }, [navigation]);

  const handleAddExpense = useCallback(() => {
    trackEvent('quick_add_pressed', {
      timestamp: new Date().toISOString(),
      period: selectedPeriod,
    });
    navigation.navigate('AddEditExpense');
  }, [navigation, selectedPeriod]);

  // Skeleton loader component
  const SkeletonCard = () => (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonLine} />
      <View style={[styles.skeletonLine, { width: '60%' }]} />
    </View>
  );

  // Empty state component
  const EmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIllustration, { backgroundColor: theme.colors.surface }]}>
        <BarChart3 size={48} color={theme.colors.textSecondary} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>No Data Yet</Text>
      <Text style={[styles.emptyDescription, { color: theme.colors.textSecondary }]}>
        Start tracking your expenses to see detailed statistics and insights.
      </Text>
      <TouchableOpacity 
        style={[styles.emptyButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleAddExpense}
        accessibilityRole="button"
        accessibilityLabel="Add your first expense"
      >
        <Text style={[styles.emptyButtonText, { color: theme.colors.white }]}>Add Expense</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return <SkeletonStatsScreen />;
  }

  if (expenses.length === 0) {
    return (
      <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
        <View style={globalStyles.screenContent}>
          <View style={[globalStyles.screenHeader, styles.headerRow]}>
            <Text style={globalStyles.textTitle}>Statistics</Text>
            <TouchableOpacity 
              style={styles.headerPlusButton}
              onPress={handleAddExpense}
              accessibilityRole="button"
              accessibilityLabel="Add new expense"
            >
              <Plus size={32} color={theme.colors.success} />
            </TouchableOpacity>
          </View>
          <EmptyState />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={globalStyles.screenContent}>
        <View style={[globalStyles.screenHeader, styles.headerRow]}>
          <Text style={globalStyles.textTitle}>Statistics</Text>
          <TouchableOpacity 
            style={styles.headerPlusButton}
            onPress={handleAddExpense}
            accessibilityRole="button"
            accessibilityLabel="Add new expense"
          >
            <Plus size={32} color={theme.colors.success} />
          </TouchableOpacity>
        </View>
        
        {/* Summary Cards */}
        <View style={styles.statsContainer}>
          <View style={[globalStyles.cardPrimary, styles.statCardVertical]}>
            <Text style={[styles.statValueBold, { color: theme.colors.text }]}>{formatCurrency(totalAmount, settings)}</Text>
            <View style={styles.statBottomRow}>
              <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.accent + '20' }]}>
                <DollarSign size={20} color={theme.colors.accent} />
              </View>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Total Expenses</Text>
            </View>
          </View>
          
          <View style={[globalStyles.cardPrimary, styles.statCardVertical]}>
            <Text style={[styles.statValueBold, { color: theme.colors.text }]}>{formatCurrency(averagePerDay, settings)}</Text>
            <View style={styles.statBottomRow}>
              <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.primary + '20' }]}>
                <Calendar size={20} color={theme.colors.primary} />
              </View>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Avg/Day</Text>
            </View>
          </View>
          
          {/* <View style={[globalStyles.cardPrimary, styles.statCardVertical]}>
            <Text style={styles.statValueBold}>{transactionCount}</Text>
            <View style={styles.statBottomRow}>
              <View style={[globalStyles.iconContainerLarge, { backgroundColor: theme.colors.success + '20' }]}>
                <Receipt size={20} color={theme.colors.success} />
              </View>
              <Text style={styles.statLabel}>Transactions</Text>
            </View>
          </View> */}
        </View>
        
        <ScrollView style={styles.contentScrollView} showsVerticalScrollIndicator={false}>
          {/* Period Selector */}
          <View style={[styles.periodSelector, { backgroundColor: theme.colors.surface }]}>
            <TouchableOpacity
              style={[styles.periodButton, selectedPeriod === 'week' && [styles.periodButtonActive, { backgroundColor: theme.colors.primary }]]}
              onPress={() => handlePeriodToggle('week')}
              accessibilityRole="button"
              accessibilityLabel="View weekly statistics"
              accessibilityState={{ selected: selectedPeriod === 'week' }}
            >
              <Text style={[styles.periodButtonText, { color: theme.colors.textSecondary }, selectedPeriod === 'week' && [styles.periodButtonTextActive, { color: theme.colors.white }]]}>
                Week
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.periodButton, selectedPeriod === 'month' && [styles.periodButtonActive, { backgroundColor: theme.colors.primary }]]}
              onPress={() => handlePeriodToggle('month')}
              accessibilityRole="button"
              accessibilityLabel="View monthly statistics"
              accessibilityState={{ selected: selectedPeriod === 'month' }}
            >
              <Text style={[styles.periodButtonText, { color: theme.colors.textSecondary }, selectedPeriod === 'month' && [styles.periodButtonTextActive, { color: theme.colors.white }]]}>
                Month
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.periodButton, selectedPeriod === 'custom' && [styles.periodButtonActive, { backgroundColor: theme.colors.primary }]]}
              onPress={() => handlePeriodToggle('custom')}
              accessibilityRole="button"
              accessibilityLabel="View custom period statistics"
              accessibilityState={{ selected: selectedPeriod === 'custom' }}
            >
              <Text style={[styles.periodButtonText, { color: theme.colors.textSecondary }, selectedPeriod === 'custom' && [styles.periodButtonTextActive, { color: theme.colors.white }]]}>
                Custom
              </Text>
            </TouchableOpacity>
          </View>

          {/* Custom Date Range */}
          {selectedPeriod === 'custom' && (
            <View style={[styles.customDateRange, { backgroundColor: theme.colors.surface }]}>
              <TouchableOpacity 
                style={[styles.dateButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.borderLight }]}
                onPress={() => setShowStartDatePicker(true)}
                accessibilityRole="button"
                accessibilityLabel={`Start date: ${format(customStartDate, 'MMM dd, yyyy')}`}
              >
                <Calendar size={16} color={theme.colors.textSecondary} />
                <Text style={[styles.dateButtonText, { color: theme.colors.text }]}>
                  {format(customStartDate, 'MMM dd, yyyy')}
                </Text>
              </TouchableOpacity>
              
              <Text style={[styles.dateRangeSeparator, { color: theme.colors.textSecondary }]}>to</Text>
              
              <TouchableOpacity 
                style={[styles.dateButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.borderLight }]}
                onPress={() => setShowEndDatePicker(true)}
                accessibilityRole="button"
                accessibilityLabel={`End date: ${format(customEndDate, 'MMM dd, yyyy')}`}
              >
                <Calendar size={16} color={theme.colors.textSecondary} />
                <Text style={[styles.dateButtonText, { color: theme.colors.text }]}>
                  {format(customEndDate, 'MMM dd, yyyy')}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Date Picker Modals for Android */}
          {showStartDatePicker && (
            <DateTimePicker
              value={customStartDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowStartDatePicker(false);
                if (selectedDate) {
                  setCustomStartDate(selectedDate);
                  // Ensure end date is not before start date
                  if (selectedDate > customEndDate) {
                    setCustomEndDate(selectedDate);
                  }
                }
              }}
              maximumDate={new Date()}
              minimumDate={new Date(2020, 0, 1)}
              themeVariant={isDark ? 'dark' : 'light'}
            />
          )}

          {showEndDatePicker && (
            <DateTimePicker
              value={customEndDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowEndDatePicker(false);
                if (selectedDate) {
                  setCustomEndDate(selectedDate);
                  // Ensure start date is not after end date
                  if (selectedDate < customStartDate) {
                    setCustomStartDate(selectedDate);
                  }
                }
              }}
              maximumDate={new Date()}
              minimumDate={customStartDate}
              themeVariant={isDark ? 'dark' : 'light'}
            />
          )}

        {/* Chart Type Selector */}
        <View style={[styles.chartTypeSelector, { backgroundColor: theme.colors.surface }]}>
          <TouchableOpacity
            style={[styles.chartTypeButton, chartType === 'bar' && [styles.chartTypeButtonActive, { backgroundColor: theme.colors.primary }]]}
            onPress={() => handleChartTypeToggle('bar')}
            accessibilityRole="button"
            accessibilityLabel="View bar chart"
            accessibilityState={{ selected: chartType === 'bar' }}
          >
            <BarChart3 size={18} color={chartType === 'bar' ? theme.colors.white : theme.colors.textSecondary} />
            <Text style={[styles.chartTypeText, { color: theme.colors.textSecondary }, chartType === 'bar' && [styles.chartTypeTextActive, { color: theme.colors.white }]]}>
              Bar
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.chartTypeButton, chartType === 'line' && [styles.chartTypeButtonActive, { backgroundColor: theme.colors.primary }]]}
            onPress={() => handleChartTypeToggle('line')}
            accessibilityRole="button"
            accessibilityLabel="View line chart"
            accessibilityState={{ selected: chartType === 'line' }}
          >
            <TrendingUp size={18} color={chartType === 'line' ? theme.colors.white : theme.colors.textSecondary} />
            <Text style={[styles.chartTypeText, { color: theme.colors.textSecondary }, chartType === 'line' && [styles.chartTypeTextActive, { color: theme.colors.white }]]}>
              Line
            </Text>
          </TouchableOpacity>
        </View>
          
        {/* Trend Chart */}
        <View style={styles.chartSection}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>Spending Trend</Text>
          </View>
            <View 
              style={[styles.chartContainer, { backgroundColor: theme.colors.surface }]}
              accessibilityLabel={`${chartType === 'bar' ? 'Bar' : 'Line'} chart showing spending trend over ${selectedPeriod}`}
              accessibilityRole="image"
            >
              {chartType === 'bar' ? (
                <BarChart
                  data={chartData}
                  width={selectedPeriod === 'week' ? screenWidth - 80 : screenWidth - 65}
                  height={200}
                  barWidth={selectedPeriod === 'week' ? 20 : 30}
                  spacing={selectedPeriod === 'week' ? 20 : 20}
                  roundedTop
                  roundedBottom
                  hideRules
                  xAxisThickness={0}
                  yAxisThickness={0}
                  yAxisTextStyle={{ color: theme.colors.textSecondary, fontSize: 12, fontFamily: typography.medium }}
                  xAxisLabelTextStyle={{ 
                    color: theme.colors.textSecondary, 
                    fontSize: selectedPeriod === 'week' ? 11 : 12,
                    textAlign: 'center',
                    fontFamily: typography.medium
                  }}
                  noOfSections={4}
                  maxValue={chartMaxValue}
                  isAnimated
                  animationDuration={1000}
                  showYAxisIndices
                  yAxisIndicesColor={theme.colors.border}
                  yAxisIndicesWidth={1}
                />
              ) : (
                <LineChart
                  data={chartData}
                  width={selectedPeriod === 'week' ? screenWidth - 120 : screenWidth - 65}
                  height={200}
                  spacing={selectedPeriod === 'week' ? 40 : 60}
                  hideRules
                  xAxisThickness={0}
                  yAxisThickness={0}
                  yAxisTextStyle={{ color: theme.colors.textSecondary, fontSize: 12, fontFamily: typography.medium }}
                  xAxisLabelTextStyle={{ 
                    color: theme.colors.textSecondary, 
                    fontSize: selectedPeriod === 'week' ? 11 : 12,
                    textAlign: 'center',
                    fontFamily: typography.medium
                  }}
                  noOfSections={4}
                  maxValue={chartMaxValue}
                  isAnimated
                  animationDuration={1000}
                  color={theme.colors.primary}
                  thickness={3}
                  showYAxisIndices
                  yAxisIndicesColor={theme.colors.border}
                  yAxisIndicesWidth={1}
                />
              )}
            </View>
          </View>

        {/* Category Breakdown */}
        <View style={styles.categorySection}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>Category Breakdown</Text>
            {selectedCategory && (
              <TouchableOpacity 
                onPress={() => handleCategorySelect(null)}
                accessibilityRole="button"
                accessibilityLabel="Clear category filter"
              >
                <Text style={[styles.clearFilterText, { color: theme.colors.primary }]}>Clear Filter</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {pieData.length > 0 ? (
            <View style={[styles.categoryBreakdown, { backgroundColor: theme.colors.background }]}>
              <View 
                style={[styles.pieChartContainer, { backgroundColor: theme.colors.background, borderRadius: 12 }]}
                accessibilityLabel={`Pie chart showing category breakdown. Total amount: ${formatCurrency(totalAmount, settings)}`}
                accessibilityRole="image"
              >
                <PieChart
                  data={pieData}
                  radius={80}
                  innerRadius={70}
                  centerLabelComponent={() => (
                    <View style={[styles.pieCenterLabel, { 
                      backgroundColor: theme.colors.background, 
                      borderRadius: 70,
                      width: 140,
                      height: 140,
                      justifyContent: 'center',
                      alignItems: 'center'
                    }]}>
                      <Text style={[styles.pieCenterValue, { color: theme.colors.text }]}>
                        {formatCurrency(totalAmount, settings)}
                      </Text>
                      <Text style={[styles.pieCenterSubtext, { color: theme.colors.textSecondary }]}>
                        Total
                      </Text>
                    </View>
                  )}
                  onPress={(item: any, index: number) => {
                    const categoryId = pieData[index]?.categoryId;
                    handleCategorySelect(categoryId === selectedCategory ? null : categoryId || null);
                  }}
                  showText={false}
                  showValuesAsLabels={false}
                  showGradient={false}
                  strokeWidth={2}
                  strokeColor={theme.colors.surface}
                />
              </View>
              
              <View style={styles.categoryLegend}>
                {topCategories.map((item, index) => (
                  <TouchableOpacity
                    key={item.category.id}
                    style={[
                      styles.legendItem,
                      { backgroundColor: theme.colors.background },
                      selectedCategory === item.category.id && [styles.legendItemSelected, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]
                    ]}
                    onPress={() => handleCategorySelect(
                      selectedCategory === item.category.id ? null : item.category.id
                    )}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.category.name} category: ${formatCurrency(item.total, settings)} (${formatPercentage(item.percentage, 1)})`}
                    accessibilityState={{ selected: selectedCategory === item.category.id }}
                  >
                    <View style={[globalStyles.iconContainerLarge, { backgroundColor: item.category.color + '20' || theme.colors.accentLight }]}>
                      {renderCategoryIcon(item.category.icon, 16, item.category.color || theme.colors.primary)}
                    </View>
                    <View style={styles.legendContent}>
                      <Text style={[styles.legendText, { color: theme.colors.text }]}>{item.category.name}</Text>
                      <Text style={[styles.legendAmount, { color: theme.colors.textSecondary }]}>{formatCurrency(item.total, settings)}</Text>
                    </View>
                    <Text style={[styles.legendPercentage, { color: theme.colors.textSecondary }]}>{formatPercentage(item.percentage, 1)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.emptyChartState}>
              <PieChartIcon size={48} color={theme.colors.textTertiary} />
              <Text style={[styles.emptyChartText, { color: theme.colors.textSecondary }]}>
                {selectedPeriod === 'custom' ? 'No expenses in selected period' : 'No category data available'}
              </Text>
            </View>
          )}

          {/* All Categories List */}
          {topCategories.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>All Categories</Text>
              {topCategories.map((item, index) => (
                <View key={item.category.id} style={[styles.categoryItem, { backgroundColor: theme.colors.surface }]}>
                  <View style={[styles.categoryRank, { backgroundColor: theme.colors.background }]}>
                    <Text style={[styles.rankNumber, { color: theme.colors.textSecondary }]}>{index + 1}</Text>
                  </View>
                  <View style={styles.categoryInfo}>
                    <View style={[globalStyles.iconContainerLarge, { backgroundColor: item.category.color + '20' || theme.colors.accentLight }]}>
                      {renderCategoryIcon(item.category.icon, 18, item.category.color || theme.colors.primary)}
                    </View>
                    <View style={styles.categoryDetails}>
                      <Text style={[styles.categoryName, { color: theme.colors.text }]}>{item.category.name}</Text>
                      <Text style={[styles.categoryTransactions, { color: theme.colors.textSecondary }]}>
                        {item.count} transaction{item.count !== 1 ? 's' : ''}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.categoryAmount}>
                    <Text style={[styles.categoryTotal, { color: theme.colors.error }]}>{formatCurrency(item.total, settings)}</Text>
                    <Text style={[styles.categoryPercentage, { color: theme.colors.textSecondary }]}>{formatPercentage(item.percentage, 1)}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Largest Expenses */}
        <View style={styles.expensesSection}>
          <View style={globalStyles.sectionHeaderNew}>
            <Text style={globalStyles.sectionTitleNew}>Largest Expenses</Text>
          </View>
            {largestExpenses.map((expense, index) => {
              const category = categories.find(c => c.id === expense.categoryId);
              return (
                <TouchableOpacity
                  key={expense.id}
                  style={[styles.expenseItem, { backgroundColor: theme.colors.surface }]}
                  onPress={() => handleExpensePress(expense.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${expense.title}, ${formatCurrency(expense.amount, settings)}, ${category?.name || 'Unknown category'}`}
                >
                  <View style={[styles.expenseRank, { backgroundColor: theme.colors.background }]}>
                    <Text style={[styles.expenseRankNumber, { color: theme.colors.textSecondary }]}>{index + 1}</Text>
                  </View>
                  <View style={styles.expenseInfo}>
                    <View style={[globalStyles.iconContainerLarge, { backgroundColor: category?.color + '20' || theme.colors.accentLight }]}>
                      {renderCategoryIcon(category?.icon, 18, category?.color || theme.colors.primary)}
                    </View>
                    <View style={styles.expenseDetails}>
                      <Text style={[styles.expenseTitle, { color: theme.colors.text }]}>{expense.title}</Text>
                      <Text style={[styles.expenseCategory, { color: theme.colors.textSecondary }]}>{category?.name || 'Unknown'}</Text>
                      <Text style={[styles.expenseDate, { color: theme.colors.textSecondary }]}>
                        {formatDate(new Date(expense.date), settings, 'medium')}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.expenseAmount, { color: theme.colors.error }]}>{formatCurrency(expense.amount, settings)}</Text>
                </TouchableOpacity>
              );
            })}
        </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contentScrollView: {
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
  statCardVertical: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  statBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statValueBold: {
    fontSize: 24,
    fontFamily: typography.bold,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 13,
    fontFamily: typography.regular,
  },
  
  // Period Selector
  periodSelector: {
    flexDirection: 'row',
    borderRadius: borderRadius.lg,
    padding: 4,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  periodButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodButtonActive: {
    // backgroundColor will be set dynamically
  },
  periodButtonText: {
    fontSize: 14,
    fontFamily: typography.medium,
  },
  periodButtonTextActive: {
    fontFamily: typography.bold,
  },
  
  // Chart Type Selector
  chartTypeSelector: {
    flexDirection: 'row',
    borderRadius: borderRadius.lg,
    padding: 4,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  chartTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  chartTypeButtonActive: {
    // backgroundColor will be set dynamically
  },
  chartTypeText: {
    fontSize: 14,
    fontFamily: typography.medium,
  },
  chartTypeTextActive: {
    fontFamily: typography.bold,
  },
  
  // Custom Date Range
  customDateRange: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    justifyContent: 'center',
  },
  dateButtonText: {
    fontSize: 14,
    fontFamily: typography.medium,
    marginLeft: spacing.xs,
    textAlign: 'center',
  },
  dateRangeSeparator: {
    fontSize: 14,
    marginHorizontal: spacing.sm,
    fontFamily: typography.medium,
  },
  
  // Chart Section
  chartSection: {
    marginBottom: spacing.xl,
  },
  chartContainer: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.md,
  },
  
  // Category Section
  categorySection: {
    marginBottom: spacing.xl,
  },
  clearFilterText: {
    fontSize: 14,
    fontFamily: typography.medium,
  },
  
  // Expenses Section
  expensesSection: {
    marginBottom: spacing.xl,
  },
  
  // Category Breakdown
  categoryBreakdown: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.md,
  },
  pieChartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  pieCenterLabel: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieCenterValue: {
    fontSize: 16,
    fontFamily: typography.bold,
    textAlign: 'center',
  },
  pieCenterSubtext: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 2,
  },
  categoryLegend: {
    gap: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: borderRadius.md,
  },
  legendItemSelected: {
    borderWidth: 1,
  },
  legendContent: {
    flex: 1,
  },
  legendText: {
    fontSize: 14,
    fontFamily: typography.medium,
    marginBottom: 2,
  },
  legendAmount: {
    fontSize: 12,
  },
  legendPercentage: {
    fontSize: 14,
    fontFamily: typography.bold,
  },
  
  // Section
  section: {
    // marginBottom: spacing.lg,
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: typography.bold,
    marginBottom: spacing.md,
  },
  
  // Category Items
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  categoryRank: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  rankNumber: {
    fontSize: 14,
    fontFamily: typography.bold,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginBottom: 2,
  },
  categoryTransactions: {
    fontSize: 12,
  },
  categoryAmount: {
    alignItems: 'flex-end',
  },
  categoryTotal: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginBottom: 2,
  },
  categoryPercentage: {
    fontSize: 12,
  },
  
  // Expense Items
  expenseItem: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.sm,
  },
  expenseRank: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  expenseRankNumber: {
    fontSize: 14,
    fontFamily: typography.bold,
  },
  expenseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseTitle: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginBottom: 2,
  },
  expenseCategory: {
    fontSize: 14,
    marginBottom: 2,
  },
  expenseDate: {
    fontSize: 12,
  },
  expenseAmount: {
    fontSize: 16,
    fontFamily: typography.bold,
  },
  
  // Empty States
  emptyChartState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyChartText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  
  // Skeleton Loaders
  skeletonCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
  skeletonLine: {
    height: 16,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.sm,
  },
  
  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['6xl'],
    paddingHorizontal: spacing.xl,
  },
  emptyIllustration: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  emptyTitle: {
    fontSize: 24,
    fontFamily: typography.bold,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  emptyButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    ...shadows.md,
  },
  emptyButtonText: {
    fontSize: 16,
    fontFamily: typography.bold,
  },
});
