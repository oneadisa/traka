import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Platform,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { 
  Search, 
  Check, 
  Calendar, 
  X,
  ChevronLeft,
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
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation';
import { useStore } from '../../store';
import { Filters, Category } from '../../types';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../../styles/globalStyles';
import { useTheme } from '../../contexts/ThemeContext';

type Props = NativeStackScreenProps<MainStackParamList, 'Filter'>;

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

// Analytics function placeholder - replace with actual analytics implementation
const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  console.log(`Analytics: ${eventName}`, properties);
};

export default function FilterModal({ navigation }: Props) {
  const { categories, filters, setFilters, clearFilters } = useStore();
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  
  const [localFilters, setLocalFilters] = useState<Filters>(filters);
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleApply = () => {
    setFilters(localFilters);
    trackEvent('filter_applied', {
      hasFilters: Object.keys(localFilters).length > 0,
      filterCount: Object.keys(localFilters).length,
      categories: localFilters.categoryIds?.length || 0,
      hasDateRange: !!(localFilters.from || localFilters.to),
      hasAmountRange: !!(localFilters.minAmount || localFilters.maxAmount),
      hasSearch: !!localFilters.search,
    });
    navigation.goBack();
  };

  const handleReset = () => {
    const emptyFilters: Filters = {};
    setLocalFilters(emptyFilters);
    trackEvent('filter_applied', { action: 'reset' });
  };

  const handleClear = () => {
    clearFilters();
    setLocalFilters({});
    trackEvent('filter_applied', { action: 'clear' });
    navigation.goBack();
  };

  const toggleCategory = (categoryId: string) => {
    const currentCategories = localFilters.categoryIds || [];
    const newCategories = currentCategories.includes(categoryId)
      ? currentCategories.filter(id => id !== categoryId)
      : [...currentCategories, categoryId];
    
    setLocalFilters({
      ...localFilters,
      categoryIds: newCategories.length > 0 ? newCategories : undefined,
    });
  };

  const handleFromDateChange = (event: any, selectedDate?: Date) => {
    setShowFromDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setLocalFilters({
        ...localFilters,
        from: selectedDate.toISOString(),
      });
    }
  };

  const handleToDateChange = (event: any, selectedDate?: Date) => {
    setShowToDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setLocalFilters({
        ...localFilters,
        to: selectedDate.toISOString(),
      });
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatAmount = (amount?: number) => {
    if (!amount) return '';
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(amount);
  };

  const hasActiveFilters = Object.keys(localFilters).some(key => {
    const value = localFilters[key as keyof Filters];
    return value !== undefined && value !== null && value !== '';
  });

  const getSelectedCategoriesCount = () => {
    return localFilters.categoryIds?.length || 0;
  };

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={[styles.headerContainer, { backgroundColor: theme.colors.background, borderBottomColor: theme.colors.borderLight }]}>
        <TouchableOpacity 
          style={[styles.backButton, { backgroundColor: theme.colors.surface }]}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Cancel"
        >
          <ChevronLeft size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Filter Expenses</Text>
        </View>
        <TouchableOpacity 
          style={[styles.clearButton, { backgroundColor: theme.colors.surface }]}
          onPress={handleClear}
          accessibilityRole="button"
          accessibilityLabel="Clear all filters"
        >
          <X size={20} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={[styles.content, { backgroundColor: theme.colors.surface }]} showsVerticalScrollIndicator={false}>
        {/* Search Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Search</Text>
          <View style={[styles.searchContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
            <Search size={20} color={theme.colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: theme.colors.text }]}
              value={localFilters.search || ''}
              onChangeText={(text) => setLocalFilters({ ...localFilters, search: text || undefined })}
              placeholder="Search expenses..."
              placeholderTextColor={theme.colors.textTertiary}
              accessibilityLabel="Search expenses"
            />
          </View>
        </View>

        {/* Categories Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Categories</Text>
            {getSelectedCategoriesCount() > 0 && (
              <Text style={[styles.sectionSubtitle, { color: theme.colors.primary }]}>
                {getSelectedCategoriesCount()} selected
              </Text>
            )}
          </View>
          <View style={styles.categoryList}>
            {categories.map((category) => {
              const isSelected = localFilters.categoryIds?.includes(category.id) || false;
              return (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryItem, 
                    { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight },
                    isSelected && [styles.categoryItemSelected, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]
                  ]}
                  onPress={() => toggleCategory(category.id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={`${category.name} category`}
                >
                  <View style={[styles.categoryIconContainer, { backgroundColor: (category?.color || theme.colors.primary) + '20' }]}>
                    {renderCategoryIcon(
                      category?.icon, 
                      16, 
                      isSelected ? theme.colors.white : category?.color || theme.colors.primary
                    )}
                  </View>
                  <Text style={[styles.categoryText, { color: isSelected ? theme.colors.white : theme.colors.text }, isSelected && styles.categoryTextSelected]}>
                    {category.name}
                  </Text>
                  {isSelected && (
                    <View style={[styles.checkContainer, { backgroundColor: theme.colors.primary }]}>
                      <Check size={14} color={theme.colors.white} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Date Range Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Date Range</Text>
          <View style={styles.dateInputs}>
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowFromDatePicker(true)}
              accessibilityRole="button"
              accessibilityLabel="Select from date"
            >
              <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>From Date</Text>
              <View style={[styles.datePickerButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                <Text style={[styles.datePickerText, { color: theme.colors.text }]}>
                  {formatDate(localFilters.from) || 'Select date'}
                </Text>
                <Calendar size={20} color={theme.colors.textSecondary} />
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowToDatePicker(true)}
              accessibilityRole="button"
              accessibilityLabel="Select to date"
            >
              <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>To Date</Text>
              <View style={[styles.datePickerButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                <Text style={[styles.datePickerText, { color: theme.colors.text }]}>
                  {formatDate(localFilters.to) || 'Select date'}
                </Text>
                <Calendar size={20} color={theme.colors.textSecondary} />
              </View>
            </TouchableOpacity>
          </View>
          
          {/* Date Pickers */}
          {showFromDatePicker && (
            <DateTimePicker
              value={localFilters.from ? new Date(localFilters.from) : new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleFromDateChange}
              maximumDate={new Date()}
            />
          )}
          
          {showToDatePicker && (
            <DateTimePicker
              value={localFilters.to ? new Date(localFilters.to) : new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleToDateChange}
              maximumDate={new Date()}
              minimumDate={localFilters.from ? new Date(localFilters.from) : undefined}
            />
          )}
        </View>

        {/* Amount Range Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Amount Range</Text>
          <View style={styles.amountInputs}>
            <View style={styles.amountInput}>
              <Text style={[styles.amountLabel, { color: theme.colors.textSecondary }]}>Min Amount</Text>
              <View style={[styles.amountInputContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                <Text style={[styles.currencySymbol, { color: theme.colors.textSecondary }]}>₦</Text>
                <TextInput
                  style={[styles.amountTextInput, { color: theme.colors.text }]}
                  value={localFilters.minAmount?.toString() || ''}
                  onChangeText={(text) => setLocalFilters({ 
                    ...localFilters, 
                    minAmount: text ? parseFloat(text) : undefined 
                  })}
                  placeholder="0.00"
                  placeholderTextColor={theme.colors.textTertiary}
                  keyboardType="numeric"
                  accessibilityLabel="Minimum amount"
                />
              </View>
            </View>
            <View style={styles.amountInput}>
              <Text style={[styles.amountLabel, { color: theme.colors.textSecondary }]}>Max Amount</Text>
              <View style={[styles.amountInputContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
                <Text style={[styles.currencySymbol, { color: theme.colors.textSecondary }]}>₦</Text>
                <TextInput
                  style={[styles.amountTextInput, { color: theme.colors.text }]}
                  value={localFilters.maxAmount?.toString() || ''}
                  onChangeText={(text) => setLocalFilters({ 
                    ...localFilters, 
                    maxAmount: text ? parseFloat(text) : undefined 
                  })}
                  placeholder="0.00"
                  placeholderTextColor={theme.colors.textTertiary}
                  keyboardType="numeric"
                  accessibilityLabel="Maximum amount"
                />
              </View>
            </View>
          </View>
        </View>

        {/* Quick Filters */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Quick Filters</Text>
          <View style={styles.quickFilters}>
            <TouchableOpacity 
              style={[styles.quickFilterButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}
              onPress={() => {
                const today = new Date();
                setLocalFilters({
                  ...localFilters,
                  from: today.toISOString().split('T')[0] + 'T00:00:00.000Z',
                  to: today.toISOString().split('T')[0] + 'T23:59:59.999Z',
                });
              }}
            >
              <Text style={[styles.quickFilterText, { color: theme.colors.text }]}>Today</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.quickFilterButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}
              onPress={() => {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                setLocalFilters({
                  ...localFilters,
                  from: weekAgo.toISOString(),
                  to: new Date().toISOString(),
                });
              }}
            >
              <Text style={[styles.quickFilterText, { color: theme.colors.text }]}>Last 7 days</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.quickFilterButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}
              onPress={() => {
                const monthAgo = new Date();
                monthAgo.setMonth(monthAgo.getMonth() - 1);
                setLocalFilters({
                  ...localFilters,
                  from: monthAgo.toISOString(),
                  to: new Date().toISOString(),
                });
              }}
            >
              <Text style={[styles.quickFilterText, { color: theme.colors.text }]}>Last 30 days</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.colors.background, borderTopColor: theme.colors.borderLight }]}>
        <TouchableOpacity 
          style={[
            styles.resetButton, 
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight },
            !hasActiveFilters && styles.resetButtonDisabled
          ]} 
          onPress={handleReset}
          disabled={!hasActiveFilters}
          accessibilityRole="button"
          accessibilityLabel="Reset filters"
        >
          <Text style={[
            styles.resetButtonText, 
            { color: theme.colors.textSecondary },
            !hasActiveFilters && [styles.resetButtonTextDisabled, { color: theme.colors.textTertiary }]
          ]}>
            Reset
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.applyButton, { backgroundColor: theme.colors.primary }]} 
          onPress={handleApply}
          accessibilityRole="button"
          accessibilityLabel="Apply filters"
        >
          <Text style={[styles.applyButtonText, { color: theme.colors.white }]}>Apply Filters</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Header styles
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
  clearButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  
  // Content styles
  content: {
    flex: 1,
  },
  section: {
    padding: spacing.lg,
    marginBottom: spacing.xs,
    marginHorizontal: spacing.sm,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: typography.bold,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontFamily: typography.bold,
  },
  
  // Search styles
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: spacing.sm,
    fontFamily: typography.regular,
  },
  
  // Category styles
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    marginBottom: spacing.xs,
  },
  categoryItemSelected: {
  },
  categoryIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  categoryText: {
    fontSize: 14,
    fontFamily: typography.medium,
    marginRight: spacing.xs,
  },
  categoryTextSelected: {
  },
  checkContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Date picker styles
  dateInputs: {
    gap: spacing.md,
  },
  dateInput: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    marginBottom: spacing.xs,
    fontFamily: typography.bold,
  },
  datePickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  datePickerText: {
    fontSize: 16,
    fontFamily: typography.regular,
  },
  
  // Amount input styles
  amountInputs: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  amountInput: {
    flex: 1,
  },
  amountLabel: {
    fontSize: 14,
    marginBottom: spacing.xs,
    fontFamily: typography.bold,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  currencySymbol: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginRight: spacing.xs,
  },
  amountTextInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: typography.regular,
  },
  
  // Quick filters styles
  quickFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickFilterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  quickFilterText: {
    fontSize: 14,
    fontFamily: typography.medium,
  },
  
  // Footer styles
  footer: {
    flexDirection: 'row',
    padding: spacing.lg,
    borderTopWidth: 1,
    gap: spacing.sm,
    ...shadows.sm,
  },
  resetButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    borderWidth: 1,
  },
  resetButtonDisabled: {
    opacity: 0.5,
  },
  resetButtonText: {
    fontSize: 16,
    fontFamily: typography.bold,
  },
  resetButtonTextDisabled: {
  },
  applyButton: {
    flex: 2,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontFamily: typography.bold,
  },
});
