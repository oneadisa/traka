import { StyleSheet, Platform } from 'react-native';

// Color palette - New Design System
export const colors = {
  // Primary colors - Forest Green Palette
  primary: '#2D5A3D',
  primaryLight: '#4A7C59',
  primaryDark: '#1A3D2A',
  
  // Accent colors - Sage Green Palette
  accent: '#6B8E6B',
  accentLight: '#8FA68F',
  accentDark: '#4A5D4A',
  
  // Neutral colors
  white: '#ffffff',
  black: '#000000',
  gray50: '#FAFAFA',
  gray100: '#F5F5F5',
  gray200: '#E5E5E5',
  gray300: '#D4D4D4',
  gray400: '#A3A3A3',
  gray500: '#737373',
  gray600: '#525252',
  gray700: '#404040',
  gray800: '#262626',
  gray900: '#171717',
  
  // Semantic colors
  background: '#FAFAFA',
  surface: '#ffffff',
  surfaceElevated: '#F8F9FA',
  text: '#1A1A1A',
  textSecondary: '#4A4A4A',
  textTertiary: '#8A8A8A',
  textMuted: '#8A8A8A',
  textInverse: '#ffffff',
  border: '#E5E5E5',
  borderLight: '#F0F0F0',
  
  // Status colors
  success: '#2D5A3D',
  warning: '#D4A574',
  error: '#C65D5D',
  info: '#5A8B9A',
  
  // Chart colors - Updated to match new palette
  chart1: '#2D5A3D',
  chart2: '#6B8E6B',
  chart3: '#4A7C59',
  chart4: '#8FA68F',
  chart5: '#5A8B9A',
  chart6: '#D4A574',
  chart7: '#C65D5D',
  chart8: '#4A5D4A',
} as const;

// Typography
export const typography = {
  // Font families - Space Grotesk
  regular: 'SpaceGrotesk-Regular',
  medium: 'SpaceGrotesk-Medium',
  bold: 'SpaceGrotesk-Bold',
  
  // Font sizes
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 36,
  
  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
} as const;

// Spacing scale
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
} as const;

// Border radius
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  full: 9999,
} as const;

// Shadow styles
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  xl: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
} as const;

// Global styles factory function
export const createGlobalStyles = (theme: Theme) => StyleSheet.create({
  // Container styles
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  
  contentPadding: {
    padding: spacing.lg,
  },

  // Screen layouts
  screenContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  screenContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },

  screenHeader: {
    // marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  
  // Card styles
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.md,
  },
  
  cardSmall: {
    backgroundColor: theme.colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...shadows.sm,
  },
  
  cardLarge: {
    backgroundColor: theme.colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.lg,
  },

  // New Design System Cards
  cardPrimary: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    ...shadows.md,
    marginBottom: spacing.lg,
  },

  cardElevated: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: spacing.xl,
    ...shadows.lg,
  },

  cardOutlined: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  
  // Text styles
  text: {
    fontFamily: typography.regular,
    fontSize: typography.base,
    color: theme.colors.text,
    lineHeight: typography.lineHeight.normal * typography.base,
  },
  
  textSmall: {
    fontFamily: typography.regular,
    fontSize: typography.sm,
    color: theme.colors.textSecondary,
    lineHeight: typography.lineHeight.normal * typography.sm,
  },
  
  textLarge: {
    fontFamily: typography.medium,
    fontSize: typography.lg,
    color: theme.colors.text,
    lineHeight: typography.lineHeight.normal * typography.lg,
  },
  
  textXLarge: {
    fontFamily: typography.bold,
    fontSize: typography.xl,
    color: theme.colors.text,
    lineHeight: typography.lineHeight.tight * typography.xl,
  },
  
  textTitle: {
    fontFamily: typography.bold,
    fontSize: typography['3xl'],
    color: theme.colors.text,
    lineHeight: typography.lineHeight.tight * typography['3xl'],
  },
  
  textSubtitle: {
    fontFamily: typography.medium,
    fontSize: typography.lg,
    color: theme.colors.textSecondary,
    lineHeight: typography.lineHeight.normal * typography.lg,
  },
  
  textCaption: {
    fontFamily: typography.regular,
    fontSize: typography.xs,
    color: theme.colors.textMuted,
    lineHeight: typography.lineHeight.normal * typography.xs,
  },
  
  textError: {
    fontFamily: typography.regular,
    fontSize: typography.sm,
    color: theme.colors.error,
    lineHeight: typography.lineHeight.normal * typography.sm,
  },
  
  textSuccess: {
    fontFamily: typography.regular,
    fontSize: typography.sm,
    color: theme.colors.success,
    lineHeight: typography.lineHeight.normal * typography.sm,
  },
  
  // Button styles
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44, // Accessibility: minimum touch target
    ...shadows.sm,
  },
  
  
  buttonDanger: {
    backgroundColor: theme.colors.error,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    ...shadows.sm,
  },
  
  
  buttonTextDanger: {
    fontFamily: typography.medium,
    fontSize: typography.base,
    color: theme.colors.textInverse,
    textAlign: 'center',
  },

  // New Design System Buttons
  buttonPrimary: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    ...shadows.sm,
  },

  buttonSecondary: {
    backgroundColor: theme.colors.surfaceElevated,
    borderRadius: 12,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  buttonText: {
    fontFamily: typography.medium,
    fontSize: typography.base,
    color: theme.colors.textInverse,
    textAlign: 'center',
  },

  buttonTextSecondary: {
    fontFamily: typography.medium,
    fontSize: typography.base,
    color: theme.colors.text,
    textAlign: 'center',
  },
  
  // Input styles
  input: {
    backgroundColor: theme.colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    fontSize: typography.base,
    fontFamily: typography.regular,
    color: theme.colors.text,
    minHeight: 44, // Accessibility: minimum touch target
  },
  

  // New Design System Inputs
  inputPrimary: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    minHeight: 44,
    fontFamily: typography.regular,
    fontSize: typography.base,
    color: theme.colors.text,
  },

  inputFocused: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
  },

  inputError: {
    borderColor: theme.colors.error,
    borderWidth: 2,
  },
  
  // List styles
  listItem: {
    backgroundColor: theme.colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.sm,
  },
  
  listItemContent: {
    flex: 1,
  },
  
  listItemTitle: {
    fontFamily: typography.medium,
    fontSize: typography.base,
    color: theme.colors.text,
    marginBottom: spacing.xs,
  },
  
  listItemSubtitle: {
    fontFamily: typography.regular,
    fontSize: typography.sm,
    color: theme.colors.textSecondary,
  },

  // New Design System List Items
  listItemSettings: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    marginBottom: spacing.sm,
    minHeight: 64,
  },

  listItemExpense: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    marginBottom: spacing.sm,
    minHeight: 56,
  },

  // Icon containers
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },

  iconContainerLarge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },

  // Progress bars
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  progressLabel: {
    fontFamily: typography.medium,
    fontSize: 13,
    color: theme.colors.text,
    width: 80,
    marginRight: spacing.lg,
  },

  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.borderLight,
    borderRadius: 4,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
  },
  
  // Section styles
  section: {
    marginBottom: spacing['3xl'],
  },
  
  sectionTitle: {
    fontFamily: typography.bold,
    fontSize: typography.xl,
    color: theme.colors.text,
    marginBottom: spacing.lg,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },

  // New Design System Sections
  sectionContainer: {
    marginBottom: spacing.xl,
  },

  sectionHeaderNew: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    // marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },

  sectionTitleNew: {
    fontFamily: typography.bold,
    fontSize: 18,
    color: theme.colors.text,
    marginBottom: spacing.xs,
  },

  sectionSubtitle: {
    fontFamily: typography.regular,
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  
  // FAB styles
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  
  // Divider styles
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderLight,
    marginVertical: spacing.lg,
  },
  
  dividerThick: {
    height: 2,
    backgroundColor: theme.colors.border,
    marginVertical: spacing.lg,
  },
  
  // Skeleton styles
  skeleton: {
    backgroundColor: theme.colors.gray200,
    borderRadius: borderRadius.md,
  },
  
  skeletonText: {
    backgroundColor: theme.colors.gray200,
    borderRadius: borderRadius.sm,
    height: typography.base * typography.lineHeight.normal,
    marginBottom: spacing.sm,
  },
  
  // Empty state styles
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['xl'],
    paddingHorizontal: spacing.xl,
  },
  
  emptyStateIcon: {
    fontSize: 48,
    color: theme.colors.textMuted,
    marginBottom: spacing.lg,
  },
  
  emptyStateTitle: {
    fontFamily: typography.bold,
    fontSize: typography.xl,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  
  emptyStateDescription: {
    fontFamily: typography.regular,
    fontSize: typography.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.lineHeight.relaxed * typography.base,
    marginBottom: spacing.xl,
  },
  
  // Loading styles
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['6xl'],
  },
  
  loadingText: {
    fontFamily: typography.regular,
    fontSize: typography.base,
    color: theme.colors.textSecondary,
    marginTop: spacing.lg,
  },
  
  // Row styles
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Spacing utilities
  marginTop: {
    marginTop: spacing.lg,
  },
  
  marginBottom: {
    marginBottom: spacing.lg,
  },
  
  marginVertical: {
    marginVertical: spacing.lg,
  },
  
  marginHorizontal: {
    marginHorizontal: spacing.lg,
  },
  
  paddingTop: {
    paddingTop: spacing.lg,
  },
  
  paddingBottom: {
    paddingBottom: spacing.lg,
  },
  
  paddingVertical: {
    paddingVertical: spacing.lg,
  },
  
  paddingHorizontal: {
    paddingHorizontal: spacing.lg,
  },

  // Navigation styles
  bottomTabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },

  bottomTabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    minWidth: 60,
  },

  bottomTabIcon: {
    width: 24,
    height: 24,
    marginBottom: 4,
  },

  bottomTabLabel: {
    fontFamily: typography.medium,
    fontSize: 12,
    textAlign: 'center',
  },

  bottomTabLabelActive: {
    fontFamily: typography.medium,
    fontSize: 12,
    textAlign: 'center',
    color: theme.colors.primary,
  },

  bottomTabLabelInactive: {
    fontFamily: typography.medium,
    fontSize: 12,
    textAlign: 'center',
    color: theme.colors.textSecondary,
  },
});

// Accessibility helpers
export const accessibility = {
  // Minimum touch target size (44x44 points as per Apple HIG and Material Design)
  minTouchTarget: {
    minWidth: 44,
    minHeight: 44,
  },
  
  // Screen reader labels for charts
  chartLabel: (category: string, percentage: number, amount: string) => 
    `${category}: ${percentage.toFixed(1)}% (${amount})`,
  
  // Dynamic type support
  dynamicText: (baseSize: number) => ({
    fontSize: baseSize,
    // Note: In a real app, you'd use react-native-dynamic-type or similar
    // to respect user's accessibility text size preferences
  }),
};

// Theme variants
export const lightTheme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  accessibility,
} as const;

export const darkTheme = {
  colors: {
    ...colors,
    background: colors.gray900,
    surface: colors.gray800,
    surfaceElevated: colors.gray700,
    text: colors.white,
    textSecondary: colors.gray300,
    textMuted: colors.gray400,
    border: colors.gray700,
    borderLight: colors.gray800,
  },
  typography,
  spacing,
  borderRadius,
  shadows,
  accessibility,
} as const;

// Legacy globalStyles for backward compatibility
export const globalStyles = createGlobalStyles(lightTheme);

export type Theme = typeof lightTheme;
export type Colors = typeof colors;
export type Typography = typeof typography;
export type Spacing = typeof spacing;
export type BorderRadius = typeof borderRadius;
export type Shadows = typeof shadows;
