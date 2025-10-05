import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { colors, spacing, borderRadius } from '../styles/globalStyles';

const { width: screenWidth } = Dimensions.get('window');

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
  animated?: boolean;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius: radius = 4,
  style,
  animated = true,
}) => {
  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animated) {
      const startAnimation = () => {
        Animated.sequence([
          Animated.timing(shimmerAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(shimmerAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]).start(() => startAnimation());
      };
      startAnimation();
    }
  }, [animated, shimmerAnimation]);

  const shimmerStyle = animated ? {
    opacity: shimmerAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 0.7],
    }),
  } : {};

  return (
    <View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius: radius,
        },
        style,
      ]}
    >
      {animated && (
        <Animated.View
          style={[
            styles.shimmer,
            {
              borderRadius: radius,
            },
            shimmerStyle,
          ]}
        />
      )}
    </View>
  );
};

// Card skeleton
export const SkeletonCard: React.FC<{ style?: any }> = ({ style }) => (
  <View style={[styles.card, style]}>
    <Skeleton height={16} width="80%" style={styles.marginBottom} />
    <Skeleton height={14} width="60%" style={styles.marginBottom} />
    <Skeleton height={14} width="40%" />
  </View>
);

// List item skeleton
export const SkeletonListItem: React.FC<{ style?: any }> = ({ style }) => (
  <View style={[styles.listItem, style]}>
    <Skeleton width={40} height={40} borderRadius={20} style={styles.avatar} />
    <View style={styles.listContent}>
      <Skeleton height={16} width="70%" style={styles.marginBottom} />
      <Skeleton height={14} width="50%" />
    </View>
    <Skeleton height={16} width={60} />
  </View>
);

// Chart skeleton
export const SkeletonChart: React.FC<{ style?: any }> = ({ style }) => (
  <View style={[styles.chart, style]}>
    <Skeleton height={200} width="100%" borderRadius={12} />
    <View style={styles.chartLabels}>
      <Skeleton height={12} width={40} />
      <Skeleton height={12} width={40} />
      <Skeleton height={12} width={40} />
      <Skeleton height={12} width={40} />
    </View>
  </View>
);

// Stats card skeleton
export const SkeletonStatsCard: React.FC<{ style?: any }> = ({ style }) => (
  <View style={[styles.statsCard, style]}>
    <Skeleton width={24} height={24} borderRadius={12} style={styles.icon} />
    <Skeleton height={20} width="60%" style={styles.marginBottom} />
    <Skeleton height={16} width="40%" />
  </View>
);

// Home screen skeleton
export const SkeletonHomeScreen: React.FC = () => (
  <View style={styles.container}>
    <Skeleton height={32} width="40%" style={styles.title} />
    
    <View style={styles.statsContainer}>
      <SkeletonStatsCard />
      <SkeletonStatsCard />
    </View>
    
    <Skeleton height={24} width="50%" style={styles.sectionTitle} />
    
    <View style={styles.listContainer}>
      <SkeletonListItem />
      <SkeletonListItem />
      <SkeletonListItem />
    </View>
  </View>
);

// Stats screen skeleton
export const SkeletonStatsScreen: React.FC = () => (
  <View style={styles.container}>
    <Skeleton height={32} width="40%" style={styles.title} />
    
    <View style={styles.statsContainer}>
      <SkeletonStatsCard />
      <SkeletonStatsCard />
      <SkeletonStatsCard />
    </View>
    
    <Skeleton height={50} width="100%" borderRadius={25} style={styles.toggle} />
    
    <SkeletonChart style={styles.chartSection} />
    
    <Skeleton height={24} width="60%" style={styles.sectionTitle} />
    
    <View style={styles.listContainer}>
      <SkeletonListItem />
      <SkeletonListItem />
      <SkeletonListItem />
    </View>
  </View>
);

// Expense list skeleton
export const SkeletonExpenseList: React.FC<{ count?: number }> = ({ count = 5 }) => (
  <View style={styles.listContainer}>
    {Array.from({ length: count }, (_, index) => (
      <SkeletonListItem key={index} />
    ))}
  </View>
);

// Category list skeleton
export const SkeletonCategoryList: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <View style={styles.gridContainer}>
    {Array.from({ length: count }, (_, index) => (
      <SkeletonCard key={index} style={styles.gridItem} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
  },
  skeleton: {
    backgroundColor: colors.gray200,
    overflow: 'hidden',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.gray100,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  avatar: {
    marginRight: spacing.md,
  },
  listContent: {
    flex: 1,
  },
  chart: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  statsCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  icon: {
    marginBottom: spacing.sm,
  },
  title: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    marginBottom: spacing.lg,
    marginTop: spacing.xl,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: spacing.xl,
  },
  listContainer: {
    marginBottom: spacing.lg,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: spacing.md,
  },
  toggle: {
    marginBottom: spacing.xl,
  },
  chartSection: {
    marginBottom: spacing.xl,
  },
  marginBottom: {
    marginBottom: spacing.sm,
  },
});

export default Skeleton;
