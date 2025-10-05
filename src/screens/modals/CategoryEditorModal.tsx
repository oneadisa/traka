import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { 
  MoreHorizontal,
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
} from 'lucide-react-native';
import { MainStackParamList } from '../../navigation';
import { useStore } from '../../store';
import { Category } from '../../types';
import { createGlobalStyles, spacing, borderRadius, shadows, typography } from '../../styles/globalStyles';
import { useTheme } from '../../contexts/ThemeContext';

type Props = NativeStackScreenProps<MainStackParamList, 'CategoryEditor'>;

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

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD',
  '#98D8C8', '#F7DC6F', '#BB8FCE', '#FF9FF3', '#54A0FF', '#5F27CD',
  '#00D2D3', '#FF9F43', '#10AC84', '#EE5A24', '#0984E3', '#6C5CE7'
];

const ICONS = [
  'restaurant-outline', 'car-outline', 'bag-outline', 'film-outline', 'receipt-outline', 'medical-outline', 'school-outline', 'airplane-outline',
  'coffee-outline', 'home-outline', 'game-controller-outline', 'call-outline', 'wifi-outline', 'flash-outline',
  'briefcase-outline', 'gift-outline', 'camera-outline', 'musical-notes-outline', 'book-outline', 'fitness-outline', 'shirt-outline',
  'pills-outline', 'ellipsis-horizontal-outline'
];

export default function CategoryEditorModal({ navigation, route }: Props) {
  const { categories, addCategory, updateCategory } = useStore();
  const { theme } = useTheme();
  const globalStyles = createGlobalStyles(theme);
  const { categoryId } = route.params || {};
  
  const isEditing = !!categoryId;
  const existingCategory = categoryId ? categories.find(c => c.id === categoryId) : null;

  const [formData, setFormData] = useState({
    name: '',
    icon: 'ellipsis-horizontal-outline',
    color: '#95a5a6',
  });

  useEffect(() => {
    if (isEditing && existingCategory) {
      setFormData({
        name: existingCategory.name,
        icon: existingCategory.icon || 'ellipsis-horizontal-outline',
        color: existingCategory.color || '#95a5a6',
      });
    }
  }, [isEditing, existingCategory]);

  const handleSave = () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter a category name.');
      return;
    }

    // Check for unique name
    const trimmedName = formData.name.trim();
    const existingWithSameName = categories.find(
      cat => cat.name.toLowerCase() === trimmedName.toLowerCase() && cat.id !== categoryId
    );

    if (existingWithSameName) {
      Alert.alert('Error', 'A category with this name already exists.');
      return;
    }

    const categoryData = {
      name: trimmedName,
      icon: formData.icon,
      color: formData.color,
    };

    if (isEditing && existingCategory) {
      updateCategory(existingCategory.id, categoryData);
    } else {
      addCategory(categoryData);
    }

    navigation.goBack();
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.header, { backgroundColor: theme.colors.background, borderBottomColor: theme.colors.borderLight }]}>
          <TouchableOpacity onPress={handleCancel}>
            <Text style={[styles.cancelButton, { color: theme.colors.error }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.colors.text }]}>{isEditing ? 'Edit Category' : 'Add Category'}</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveButton, { color: theme.colors.success }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Name *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.borderLight }]}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter category name"
                placeholderTextColor={theme.colors.textTertiary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Icon</Text>
              <View style={styles.iconGrid}>
                {ICONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[
                      styles.iconOption,
                      { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight },
                      formData.icon === icon && [styles.iconOptionSelected, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]
                    ]}
                    onPress={() => setFormData({ ...formData, icon })}
                  >
                    {renderCategoryIcon(
                      icon, 
                      24, 
                      formData.icon === icon ? theme.colors.white : formData.color
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Color</Text>
              <View style={styles.colorGrid}>
                {COLORS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      formData.color === color && [styles.colorOptionSelected, { borderColor: theme.colors.text }]
                    ]}
                    onPress={() => setFormData({ ...formData, color })}
                  />
                ))}
              </View>
            </View>

            <View style={[styles.preview, { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderLight }]}>
              <Text style={[styles.previewLabel, { color: theme.colors.text }]}>Preview</Text>
              <View style={styles.previewItem}>
                <View style={[styles.previewColor, { backgroundColor: formData.color }]} />
                <MoreHorizontal 
                  size={20} 
                  color={formData.color} 
                  style={styles.previewIcon}
                />
                <Text style={[styles.previewText, { color: theme.colors.text }]}>{formData.name || 'Category Name'}</Text>
              </View>
            </View>
          </View>
        </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontFamily: typography.bold,
  },
  cancelButton: {
    fontSize: 16,
  },
  saveButton: {
    fontSize: 16,
    fontFamily: typography.bold,
  },
  content: {
    flex: 1,
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginBottom: 10,
  },
  input: {
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  iconOption: {
    width: '18%',
    aspectRatio: 1,
    borderRadius: 12,
    margin: '1%',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  iconOptionSelected: {
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  colorOption: {
    width: '18%',
    aspectRatio: 1,
    borderRadius: 20,
    margin: '1%',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderWidth: 3,
  },
  preview: {
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
  },
  previewLabel: {
    fontSize: 16,
    fontFamily: typography.bold,
    marginBottom: 15,
  },
  previewItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  previewIcon: {
    marginRight: 12,
  },
  previewText: {
    fontSize: 16,
    fontFamily: typography.medium,
  },
});
