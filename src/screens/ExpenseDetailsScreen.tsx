import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Search, 
  Tag, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  Edit, 
  Copy, 
  Trash2, 
  CreditCard, 
  Wallet, 
  ArrowUpDown, 
  MoreHorizontal, 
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
  Pill
} from 'lucide-react-native';
import { useStore } from '../store';
import { Expense, Category } from '../types';
import { MainStackParamList } from '../navigation';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../styles/globalStyles';
import { useTheme } from '../contexts/ThemeContext';

type Props = NativeStackScreenProps<MainStackParamList, 'ExpenseDetails'>;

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

const PAYMENT_METHOD_ICONS = {
  cash: Wallet,
  card: CreditCard,
  transfer: ArrowUpDown,
  wallet: Wallet,
  other: MoreHorizontal,
} as const;

const PAYMENT_METHOD_LABELS = {
  cash: 'Cash',
  card: 'Card',
  transfer: 'Transfer',
  wallet: 'Wallet',
  other: 'Other',
} as const;

// Analytics function placeholder - replace with actual analytics implementation
const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  console.log(`Analytics: ${eventName}`, properties);
};

// Format currency function - using function declaration for proper hoisting
function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
  }).format(amount);
}

// Format date function
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function ExpenseDetailsScreen({ navigation, route }: Props) {
  const { expenses, categories, deleteExpense, addExpense } = useStore();
  const { expenseId } = route.params;
  const [isNotesExpanded, setIsNotesExpanded] = useState(false);
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  
  const expense = expenses.find(e => e.id === expenseId);
  const category = expense ? categories.find(c => c.id === expense.categoryId) : null;

  // Track analytics when screen is viewed
  useEffect(() => {
    if (expense) {
      trackEvent('expense_detail_viewed', {
        expenseId: expense.id,
        categoryId: expense.categoryId,
        amount: expense.amount,
      });
    }
  }, [expense]);

  // Handle not found case
  useEffect(() => {
    if (!expense) {
      // Navigate back after a short delay to show the "not found" message
      const timer = setTimeout(() => {
        navigation.goBack();
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [expense, navigation]);

  if (!expense) {
    return (
      <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
        <View style={globalStyles.emptyState}>
          <Search size={64} color={theme.colors.textTertiary} style={globalStyles.emptyStateIcon} />
          <Text style={globalStyles.emptyStateTitle}>Expense not found</Text>
          <Text style={globalStyles.emptyStateDescription}>Navigating back...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleEdit = () => {
    navigation.navigate('AddEditExpense', { expenseId });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      `Are you sure you want to delete "${expense.title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteExpense(expenseId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleDuplicate = () => {
    const duplicatedExpense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'> = {
      title: `${expense.title} (Copy)`,
      amount: expense.amount,
      currency: 'NGN',
      categoryId: expense.categoryId,
      date: new Date().toISOString(),
      notes: expense.notes,
      paymentMethod: expense.paymentMethod,
      tags: expense.tags,
    };
    
    addExpense(duplicatedExpense);
    navigation.navigate('AddEditExpense', { 
      expenseId: 'new' // This will be the newly created expense
    });
  };

  const paymentMethodIcon = expense.paymentMethod 
    ? PAYMENT_METHOD_ICONS[expense.paymentMethod] 
    : 'ellipsis-horizontal-outline';

  const paymentMethodLabel = expense.paymentMethod 
    ? PAYMENT_METHOD_LABELS[expense.paymentMethod]
    : 'Not specified';

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={globalStyles.screenContent}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <ChevronLeft size={28} color={theme.colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Details</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            {/* Header Section */}
            <View style={styles.header}>
              <View style={styles.titleSection}>
                <Text 
                  style={[styles.title, { color: theme.colors.text }]}
                  accessibilityRole="header"
                  accessibilityLabel={`Expense title: ${expense.title}`}
                >
                  {expense.title}
                </Text>
                
                <Text 
                  style={[styles.amount, { color: theme.colors.error }]}
                  accessibilityRole="text"
                  accessibilityLabel={`Amount: ${formatCurrency(expense.amount)}`}
                >
                  {formatCurrency(expense.amount)}
                </Text>
              </View>

              {/* Category Badge */}
              <View style={[styles.categoryBadge, { backgroundColor: category?.color + '15' }]}>
                <View style={[styles.categoryIcon, { backgroundColor: category?.color || theme.colors.primary }]}>
                  {renderCategoryIcon(category?.icon, 20, theme.colors.white)}
                </View>
                <Text 
                  style={[styles.categoryText, { color: category?.color || theme.colors.primary }]}
                  accessibilityLabel={`Category: ${category?.name || 'Unknown'}`}
                >
                  {category?.name || 'Unknown'}
                </Text>
              </View>

              {/* Date and Payment Method Row */}
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Calendar size={16} color={theme.colors.textSecondary} />
                  <Text 
                    style={[styles.metaText, { color: theme.colors.textSecondary }]}
                    accessibilityLabel={`Date: ${formatDate(expense.date)}`}
                  >
                    {formatDate(expense.date)}
                  </Text>
                </View>
                
                <View style={styles.metaItem}>
                  {(() => {
                    const PaymentIcon = PAYMENT_METHOD_ICONS[expense.paymentMethod as keyof typeof PAYMENT_METHOD_ICONS] || MoreHorizontal;
                    return <PaymentIcon size={16} color={theme.colors.textSecondary} />;
                  })()}
                  <Text 
                    style={[styles.metaText, { color: theme.colors.textSecondary }]}
                    accessibilityLabel={`Payment method: ${paymentMethodLabel}`}
                  >
                    {paymentMethodLabel}
                  </Text>
                </View>
              </View>
            </View>

            {/* Notes Section - Collapsible */}
            {expense.notes && (
              <View style={styles.notesSection}>
                <TouchableOpacity
                  style={styles.notesHeader}
                  onPress={() => setIsNotesExpanded(!isNotesExpanded)}
                  accessibilityRole="button"
                  accessibilityLabel={`${isNotesExpanded ? 'Collapse' : 'Expand'} notes`}
                  accessibilityHint="Double tap to toggle notes visibility"
                >
                  <Text style={[styles.notesHeaderText, { color: theme.colors.text }]}>Notes</Text>
                  {isNotesExpanded ? <ChevronUp size={20} color={theme.colors.textSecondary} /> : <ChevronDown size={20} color={theme.colors.textSecondary} />}
                </TouchableOpacity>
                
                {isNotesExpanded && (
                  <View style={styles.notesContent}>
                    <Text 
                      style={[styles.notesText, { color: theme.colors.text }]}
                      accessibilityLabel={`Notes: ${expense.notes}`}
                    >
                      {expense.notes}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Tags Section */}
            {expense.tags && expense.tags.length > 0 && (
              <View style={styles.tagsSection}>
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Tags</Text>
                <View style={styles.tagsContainer}>
                  {expense.tags.map((tag, index) => (
                    <View 
                      key={index} 
                      style={styles.tag}
                      accessibilityLabel={`Tag: ${tag}`}
                    >
                      <Text style={[styles.tagText, { color: theme.colors.text }]}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.actions}>
              <TouchableOpacity 
                style={[styles.actionButton, styles.editButton]}
                onPress={handleEdit}
                accessibilityRole="button"
                accessibilityLabel="Edit expense"
                accessibilityHint="Opens the edit expense modal"
              >
                <Edit size={20} color={theme.colors.white} />
                <Text style={[styles.actionButtonText, { color: theme.colors.white }]}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionButton, styles.duplicateButton]}
                onPress={handleDuplicate}
                accessibilityRole="button"
                accessibilityLabel="Duplicate expense"
                accessibilityHint="Creates a copy of this expense"
              >
                <Copy size={20} color={theme.colors.white} />
                <Text style={[styles.actionButtonText, { color: theme.colors.white }]}>Duplicate</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionButton, styles.deleteButton]}
                onPress={handleDelete}
                accessibilityRole="button"
                accessibilityLabel="Delete expense"
                accessibilityHint="Permanently deletes this expense"
              >
                <Trash2 size={20} color={theme.colors.white} />
                <Text style={[styles.actionButtonText, { color: theme.colors.white }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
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
    // backgroundColor: theme.colors.surface,
    // borderBottomWidth: 1,
    // borderBottomColor: theme.colors.borderLight,
    ...shadows.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FAFAFA',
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
    color: '#1A1A1A',
  },
  headerSpacer: {
    width: 44,
  },
  content: {
    padding: spacing.lg,
  },
  
  // Header section styles
  header: {
    backgroundColor: '#ffffff',
    padding: spacing.xl,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.lg,
    alignItems: 'center',
    ...shadows.md,
    elevation: 3,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 24,
    fontFamily: typography.bold,
    color: '#1A1A1A',
    marginBottom: spacing.md,
    textAlign: 'center',
    lineHeight: 30,
  },
  amount: {
    fontSize: 32,
    fontFamily: typography.bold,
    color: '#C65D5D',
    textAlign: 'center',
  },
  
  // Category badge styles
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    marginBottom: spacing.lg,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  categoryText: {
    fontSize: 16,
    fontFamily: typography.bold,
  },
  
  // Meta row styles
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  metaText: {
    fontSize: 14,
    color: '#4A4A4A',
    marginLeft: spacing.xs,
    fontFamily: typography.medium,
  },
  
  // Notes section styles
  notesSection: {
    backgroundColor: '#ffffff',
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
    overflow: 'hidden',
  },
  notesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: '#FAFAFA',
  },
  notesHeaderText: {
    fontSize: 16,
    fontFamily: typography.bold,
    color: '#1A1A1A',
  },
  notesContent: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  notesText: {
    fontSize: 15,
    color: '#1A1A1A',
    lineHeight: 22,
    fontFamily: typography.regular,
  },
  
  // Tags section styles
  tagsSection: {
    backgroundColor: '#ffffff',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: typography.bold,
    color: '#1A1A1A',
    marginBottom: spacing.md,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#8FA68F',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
    marginBottom: spacing.xs,
  },
  tagText: {
    fontSize: 13,
    color: '#1A1A1A',
    fontFamily: typography.medium,
  },
  
  // Action buttons styles
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: typography.bold,
    marginLeft: spacing.xs,
  },
  editButton: {
    backgroundColor: '#2D5A3D',
  },
  duplicateButton: {
    backgroundColor: '#D4A574',
  },
  deleteButton: {
    backgroundColor: '#C65D5D',
  },
});