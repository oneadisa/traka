import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Alert,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { 
  ChevronLeft,
  Calendar,
  Wallet,
  CreditCard,
  ArrowUpDown,
  MoreHorizontal,
  X,
  Trash2,
  Check,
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
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation';
import { useStore } from '../../store';
import { Expense, Category } from '../../types';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../../styles/globalStyles';
import { useTheme } from '../../contexts/ThemeContext';

type Props = NativeStackScreenProps<MainStackParamList, 'AddEditExpense'>;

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

interface FormData {
  title: string;
  amount: string;
  categoryId: string;
  date: Date;
  notes: string;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'wallet' | 'other';
  tags: string;
}

interface FormErrors {
  title?: string;
  amount?: string;
  categoryId?: string;
  date?: string;
}

const PAYMENT_METHODS = [
  { key: 'cash', label: 'Cash', icon: Wallet },
  { key: 'card', label: 'Card', icon: CreditCard },
  { key: 'transfer', label: 'Transfer', icon: ArrowUpDown },
  { key: 'wallet', label: 'Wallet', icon: Wallet },
  { key: 'other', label: 'Other', icon: MoreHorizontal },
] as const;

export default function AddEditExpenseModal({ navigation, route }: Props) {
  const { expenses, categories, settings, addExpense, updateExpense, deleteExpense } = useStore();
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const { expenseId } = route.params || {};
  
  const isEditing = !!expenseId;
  const existingExpense = expenseId ? expenses.find(e => e.id === expenseId) : null;

  const [formData, setFormData] = useState<FormData>({
    title: '',
    amount: '',
    categoryId: categories[0]?.id || '',
    date: new Date(),
    notes: '',
    paymentMethod: 'cash',
    tags: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isDirty, setIsDirty] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleInputRef = useRef<TextInput>(null);
  const amountInputRef = useRef<TextInput>(null);

  // Initialize form data
  useEffect(() => {
    if (isEditing && existingExpense) {
      setFormData({
        title: existingExpense.title,
        amount: existingExpense.amount.toString(),
        categoryId: existingExpense.categoryId,
        date: new Date(existingExpense.date),
        notes: existingExpense.notes || '',
        paymentMethod: existingExpense.paymentMethod || 'cash',
        tags: existingExpense.tags?.join(', ') || '',
      });
    }
  }, [isEditing, existingExpense]);

  // Track dirty state
  useEffect(() => {
    if (isEditing && existingExpense) {
      const hasChanges = 
        formData.title !== existingExpense.title ||
        formData.amount !== existingExpense.amount.toString() ||
        formData.categoryId !== existingExpense.categoryId ||
        formData.date.toISOString() !== existingExpense.date ||
        formData.notes !== (existingExpense.notes || '') ||
        formData.paymentMethod !== (existingExpense.paymentMethod || 'cash') ||
        formData.tags !== (existingExpense.tags?.join(', ') || '');
      
      setIsDirty(hasChanges);
    } else {
      const hasData = !!(formData.title.trim() || formData.amount.trim() || formData.notes.trim() || formData.tags.trim());
      setIsDirty(hasData);
    }
  }, [formData, existingExpense, isEditing]);

  // Validation functions
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Title validation
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    // Amount validation
    if (!formData.amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else {
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.amount = 'Amount must be a positive number';
      }
    }

    // Category validation
    if (!formData.categoryId) {
      newErrors.categoryId = 'Category is required';
    }

    // Date validation
    const now = new Date();
    if (formData.date > now) {
      newErrors.date = 'Date cannot be in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      // Focus first error field
      if (errors.title) {
        titleInputRef.current?.focus();
      } else if (errors.amount) {
        amountInputRef.current?.focus();
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const expenseData = {
        title: formData.title.trim(),
        amount: parseFloat(formData.amount),
        currency: 'NGN',
        categoryId: formData.categoryId,
        date: formData.date.toISOString(),
        notes: formData.notes.trim() || undefined,
        paymentMethod: formData.paymentMethod,
        tags: formData.tags.trim() ? formData.tags.split(',').map(tag => tag.trim()) : undefined,
      };

      if (isEditing && existingExpense) {
        updateExpense(existingExpense.id, expenseData);
        console.log('Analytics: expense_updated', {
          expenseId: existingExpense.id,
          amount: expenseData.amount,
          categoryId: expenseData.categoryId,
          timestamp: new Date().toISOString(),
        });
      } else {
        addExpense(expenseData);
        console.log('Analytics: expense_added', {
          amount: expenseData.amount,
          categoryId: expenseData.categoryId,
          paymentMethod: expenseData.paymentMethod,
          timestamp: new Date().toISOString(),
        });
      }

      navigation.goBack();
    } catch (error) {
      console.error('Error saving expense:', error);
      Alert.alert('Error', 'Failed to save expense. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!isEditing || !existingExpense) return;

    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteExpense(existingExpense.id);
            console.log('Analytics: expense_deleted', {
              expenseId: existingExpense.id,
              amount: existingExpense.amount,
              timestamp: new Date().toISOString(),
            });
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    if (isDirty) {
      Alert.alert(
        'Discard Changes?',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setFormData({ ...formData, date: selectedDate });
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-CA'); // YYYY-MM-DD format
  };

  const updateFormData = (updates: Partial<FormData>) => {
    setFormData({ ...formData, ...updates });
    // Clear related errors when user starts typing
    if (updates.title && errors.title) {
      setErrors({ ...errors, title: undefined });
    }
    if (updates.amount && errors.amount) {
      setErrors({ ...errors, amount: undefined });
    }
    if (updates.categoryId && errors.categoryId) {
      setErrors({ ...errors, categoryId: undefined });
    }
    if (updates.date && errors.date) {
      setErrors({ ...errors, date: undefined });
    }
  };

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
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
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>{isEditing ? 'Edit Expense' : 'Add Expense'}</Text>
        </View>
        <View style={styles.headerActions}>
          {isEditing && (
            <TouchableOpacity 
              style={[styles.deleteButton, { backgroundColor: theme.colors.surface }]}
              onPress={handleDelete} 
              accessibilityRole="button"
              accessibilityLabel="Delete expense"
            >
              <Trash2 size={20} color={theme.colors.error} />
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={[styles.saveButton, { backgroundColor: theme.colors.primary }, isSubmitting && styles.saveButtonDisabled]}
            onPress={handleSave} 
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel={isSubmitting ? 'Saving...' : 'Save expense'}
          >
            <Check size={20} color={theme.colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={[styles.content, { backgroundColor: theme.colors.background }]} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          {/* Title Field */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Title *</Text>
            <TextInput
              ref={titleInputRef}
              style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.borderLight }, errors.title && [styles.inputError, { borderColor: theme.colors.error }]]}
              value={formData.title}
              onChangeText={(text) => updateFormData({ title: text })}
              placeholder="Enter expense title"
              placeholderTextColor={theme.colors.textTertiary}
              accessibilityLabel="Expense title"
              accessibilityHint="Enter a descriptive title for your expense"
            />
            {errors.title && (
              <Text style={[styles.errorText, { color: theme.colors.error }]} accessibilityRole="alert">
                {errors.title}
              </Text>
            )}
          </View>

          {/* Amount Field */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Amount *</Text>
            <View style={[styles.amountContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
              <Text style={[styles.currencySymbol, { color: theme.colors.textSecondary }]}>₦</Text>
                <TextInput
                  ref={amountInputRef}
                  style={[styles.input, styles.amountInput, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.borderLight }, errors.amount && [styles.inputError, { borderColor: theme.colors.error }]]}
                  value={formData.amount}
                  onChangeText={(text) => updateFormData({ amount: text })}
                  placeholder="0.00"
                  placeholderTextColor={theme.colors.textTertiary}
                  keyboardType="numeric"
                  accessibilityLabel="Expense amount"
                  accessibilityHint="Enter the amount spent"
                />
            </View>
            {errors.amount && (
              <Text style={[styles.errorText, { color: theme.colors.error }]} accessibilityRole="alert">
                {errors.amount}
              </Text>
            )}
          </View>

          {/* Category Field */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Category *</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScrollView}
            >
              <View style={styles.categorySelector}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryOption,
                      { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight },
                      formData.categoryId === category.id && [styles.categoryOptionSelected, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]
                    ]}
                    onPress={() => updateFormData({ categoryId: category.id })}
                    accessibilityRole="button"
                    accessibilityLabel={`${category.name} category`}
                    accessibilityState={{ selected: formData.categoryId === category.id }}
                  >
                    <View style={[
                      styles.categoryIconContainer, 
                      { backgroundColor: (category?.color || theme.colors.primary) + '20' }
                    ]}>
                      {renderCategoryIcon(
                        category?.icon, 
                        16, 
                        formData.categoryId === category.id ? theme.colors.white : category?.color || theme.colors.primary
                      )}
                    </View>
                    <Text style={[
                      styles.categoryText,
                      formData.categoryId === category.id && styles.categoryTextSelected,
                      { color: formData.categoryId === category.id ? theme.colors.white : theme.colors.text }
                    ]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            {errors.categoryId && (
              <Text style={[styles.errorText, { color: theme.colors.error }]} accessibilityRole="alert">
                {errors.categoryId}
              </Text>
            )}
          </View>

          {/* Date Field */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Date *</Text>
            <TouchableOpacity
              style={[styles.input, styles.dateInput, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }, errors.date && [styles.inputError, { borderColor: theme.colors.error }]]}
              onPress={() => setShowDatePicker(true)}
              accessibilityRole="button"
              accessibilityLabel="Select date"
              accessibilityHint="Tap to open date picker"
            >
              <Text style={[styles.dateText, { color: theme.colors.text }, errors.date && [styles.errorText, { color: theme.colors.error }]]}>
                {formatDate(formData.date)}
              </Text>
              <Calendar size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
            {errors.date && (
              <Text style={[styles.errorText, { color: theme.colors.error }]} accessibilityRole="alert">
                {errors.date}
              </Text>
            )}
            {showDatePicker && (
              <DateTimePicker
                value={formData.date}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                maximumDate={new Date()}
              />
            )}
          </View>

          {/* Payment Method Field */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Payment Method</Text>
            <View style={styles.paymentMethodSelector}>
              {PAYMENT_METHODS.map((method) => (
                <TouchableOpacity
                  key={method.key}
                  style={[
                    styles.paymentMethodOption,
                    { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight },
                    formData.paymentMethod === method.key && [styles.paymentMethodOptionSelected, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]
                  ]}
                  onPress={() => updateFormData({ paymentMethod: method.key })}
                  accessibilityRole="button"
                  accessibilityLabel={`${method.label} payment method`}
                  accessibilityState={{ selected: formData.paymentMethod === method.key }}
                >
                  {(() => {
                    const PaymentIcon = method.icon;
                    return <PaymentIcon size={16} color={formData.paymentMethod === method.key ? theme.colors.white : theme.colors.textSecondary} />;
                  })()}
                  <Text style={[
                    styles.paymentMethodText,
                    formData.paymentMethod === method.key && styles.paymentMethodTextSelected,
                    { color: formData.paymentMethod === method.key ? theme.colors.white : theme.colors.text }
                  ]}>
                    {method.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Notes Field */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.borderLight }]}
              value={formData.notes}
              onChangeText={(text) => updateFormData({ notes: text })}
              placeholder="Add notes (optional)"
              placeholderTextColor={theme.colors.textTertiary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              accessibilityLabel="Expense notes"
              accessibilityHint="Optional notes about this expense"
            />
          </View>

          {/* Tags Field */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Tags</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.borderLight }]}
              value={formData.tags}
              onChangeText={(text) => updateFormData({ tags: text })}
              placeholder="tag1, tag2, tag3"
              placeholderTextColor={theme.colors.textTertiary}
              accessibilityLabel="Expense tags"
              accessibilityHint="Enter tags separated by commas"
            />
          </View>
        </View>
      </ScrollView>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  saveButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  deleteButton: {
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
  form: {
    padding: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginBottom: spacing.xs,
  },
  input: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    fontSize: 16,
    borderWidth: 1,
    fontFamily: typography.regular,
    ...shadows.sm,
  },
  inputError: {
    borderWidth: 2,
  },
  errorText: {
    fontSize: 14,
    marginTop: spacing.xs,
    fontFamily: typography.medium,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    ...shadows.sm,
  },
  currencySymbol: {
    fontSize: 16,
    fontFamily: typography.bold,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  amountInput: {
    flex: 1,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
    paddingLeft: 0,
  },
  categoryScrollView: {
    marginHorizontal: -spacing.xs,
  },
  categorySelector: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xs,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginHorizontal: spacing.xs,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    ...shadows.sm,
  },
  categoryOptionSelected: {
    ...shadows.md,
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
  },
  categoryTextSelected: {
    fontFamily: typography.bold,
  },
  dateInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: spacing.md,
  },
  dateText: {
    fontSize: 16,
    fontFamily: typography.regular,
  },
  paymentMethodSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  paymentMethodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    ...shadows.sm,
  },
  paymentMethodOptionSelected: {
    ...shadows.md,
  },
  paymentMethodText: {
    fontSize: 14,
    fontFamily: typography.medium,
    marginLeft: spacing.xs,
  },
  paymentMethodTextSelected: {
    fontFamily: typography.bold,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
});
