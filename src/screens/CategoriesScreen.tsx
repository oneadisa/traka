import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Folder, 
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
import { MainStackParamList } from '../navigation';
import { useStore } from '../store';
import { Category } from '../types';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../styles/globalStyles';
import { useTheme } from '../contexts/ThemeContext';

type Props = NativeStackScreenProps<MainStackParamList, 'Categories'>;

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
    case 'restaurant':
      return <Utensils {...iconProps} />;
    case 'car':
      return <Car {...iconProps} />;
    case 'shopping-bag':
      return <ShoppingBag {...iconProps} />;
    case 'movie':
      return <Film {...iconProps} />;
    case 'receipt':
      return <FileText {...iconProps} />;
    case 'medical-bag':
      return <Heart {...iconProps} />;
    case 'school':
      return <GraduationCap {...iconProps} />;
    case 'airplane':
      return <Plane {...iconProps} />;
    
    // Additional patterns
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

export default function CategoriesScreen({ navigation }: Props) {
  const { categories, deleteCategory, reorderCategories, expenses } = useStore();
  const [reassignModalVisible, setReassignModalVisible] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);

  const sortedCategories = [...categories].sort((a, b) => (a.order || 0) - (b.order || 0));

  const getExpenseCount = (categoryId: string) => {
    return expenses.filter(expense => expense.categoryId === categoryId).length;
  };

  const handleDeleteCategory = (category: Category) => {
    if (category.isDefault) {
      Alert.alert('Cannot Delete', 'Default categories cannot be deleted.');
      return;
    }

    const expenseCount = getExpenseCount(category.id);
    
    if (expenseCount > 0) {
      setCategoryToDelete(category);
      setReassignModalVisible(true);
    } else {
      Alert.alert(
        'Delete Category',
        `Are you sure you want to delete "${category.name}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => deleteCategory(category.id) }
        ]
      );
    }
  };

  const handleReassignAndDelete = (reassignToId: string) => {
    if (categoryToDelete) {
      deleteCategory(categoryToDelete.id, reassignToId);
      setReassignModalVisible(false);
      setCategoryToDelete(null);
    }
  };

  const handleDragEnd = ({ data }: { data: Category[] }) => {
    const categoryIds = data.map(category => category.id);
    reorderCategories(categoryIds);
  };

  const renderCategoryItem = ({ item, drag, isActive }: RenderItemParams<Category>) => {
    const canDelete = !item.isDefault;
    const expenseCount = getExpenseCount(item.id);
    
    return (
      <TouchableOpacity
        style={[
          styles.categoryItem,
          { backgroundColor: theme.colors.surface },
          isActive && styles.categoryItemActive
        ]}
        onLongPress={drag}
        disabled={isActive}
      >
        <View style={styles.categoryInfo}>
          {/* <View style={[styles.categoryColor, { backgroundColor: item.color || '#95a5a6' }]} /> */}
          {renderCategoryIcon(
            item.icon, 
            20, 
            item.color || theme.colors.primary
          )}
          <View style={styles.categoryTextContainer}>
            <Text style={[styles.categoryName, { color: theme.colors.text }]}>{item.name}</Text>
            <Text style={[styles.expenseCount, { color: theme.colors.textSecondary }]}>{expenseCount} {expenseCount === 1 ? 'expense' : 'expenses'}</Text>
          </View>
          {item.isDefault && (
            <View style={[styles.defaultBadge, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.defaultBadgeText, { color: theme.colors.textSecondary }]}>Default</Text>
            </View>
          )}
        </View>
        
        <View style={styles.categoryActions}>
          <TouchableOpacity 
            style={[styles.editButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('CategoryEditor', { categoryId: item.id })}
          >
            <Edit size={16} color="#ffffff" />
          </TouchableOpacity>
          
          {canDelete && (
            <TouchableOpacity 
              style={[styles.deleteButton, { backgroundColor: theme.colors.error }]}
              onPress={() => handleDeleteCategory(item)}
            >
              <Trash2 size={16} color="#ffffff" />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={globalStyles.screenContainer} edges={['top', 'left', 'right']}>
      <View style={globalStyles.screenContent}>
        <View style={[styles.headerContainer, { backgroundColor: theme.colors.background, borderBottomWidth: 1, borderBottomColor: theme.colors.borderLight }]}>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: theme.colors.surface }]}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ChevronLeft size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Categories</Text>
          </View>
          <TouchableOpacity 
            style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('CategoryEditor', {})}
            accessibilityRole="button"
            accessibilityLabel="Add new category"
          >
            <Plus size={20} color={theme.colors.white} />
          </TouchableOpacity>
        </View>

      <DraggableFlatList
        data={sortedCategories}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.id}
        onDragEnd={handleDragEnd}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={globalStyles.emptyState}>
            <Folder size={48} color={theme.colors.textTertiary} style={globalStyles.emptyStateIcon} />
            <Text style={globalStyles.emptyStateTitle}>No categories found</Text>
            <Text style={globalStyles.emptyStateDescription}>Tap "Add Category" to create your first category</Text>
          </View>
        }
      />

      {/* Reassignment Modal */}
      <Modal
        visible={reassignModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setReassignModalVisible(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Reassign Expenses</Text>
            <Text style={[styles.modalText, { color: theme.colors.textSecondary }]}>
              "{categoryToDelete?.name}" has {getExpenseCount(categoryToDelete?.id || '')} expenses. 
              Choose a category to reassign them to:
            </Text>
            
            <View style={styles.reassignOptions}>
              {sortedCategories
                .filter(cat => cat.id !== categoryToDelete?.id)
                .map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={[styles.reassignOption, { backgroundColor: theme.colors.surface }]}
                    onPress={() => handleReassignAndDelete(category.id)}
                  >
                    <View style={[styles.reassignColor, { backgroundColor: category.color || '#95a5a6' }]} />
                    <Text style={[styles.reassignName, { color: theme.colors.text }]}>{category.name}</Text>
                  </TouchableOpacity>
                ))}
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalCancelButton, { backgroundColor: theme.colors.surface }]}
                onPress={() => setReassignModalVisible(false)}
              >
                <Text style={[styles.modalCancelText, { color: theme.colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  listContainer: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
  },
  categoryItem: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...shadows.md,
    elevation: 3,
  },
  categoryItemActive: {
    transform: [{ scale: 1.02 }],
    shadowOpacity: 0.2,
    elevation: 8,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.sm,
  },
  categoryColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: spacing.sm,
  },
  categoryIcon: {
    marginRight: spacing.sm,
  },
  categoryTextContainer: {
    marginLeft: spacing.sm,
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginBottom: 2,
  },
  expenseCount: {
    fontSize: 12,
    fontFamily: typography.regular,
  },
  defaultBadge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    marginLeft: spacing.sm,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontFamily: typography.bold,
  },
  categoryActions: {
    flexDirection: 'row',
  },
  editButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginRight: spacing.xs,
  },
  deleteButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
    paddingHorizontal: spacing.xl,
  },
  emptyText: {
    fontSize: 18,
    fontFamily: typography.bold,
    color: '#1A1A1A',
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#4A4A4A',
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: typography.regular,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
    ...shadows.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: typography.bold,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
    fontFamily: typography.regular,
  },
  reassignOptions: {
    marginBottom: spacing.lg,
  },
  reassignOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xs,
  },
  reassignColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: spacing.sm,
  },
  reassignName: {
    fontSize: 16,
    fontFamily: typography.medium,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  modalCancelButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
  },
  modalCancelText: {
    fontSize: 16,
    fontFamily: typography.bold,
  },
});
