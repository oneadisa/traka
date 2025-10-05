import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../styles/globalStyles';

const { width: screenWidth } = Dimensions.get('window');

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  onPress?: () => void;
  onDismiss?: (id: string) => void;
}

interface ToastItemProps extends ToastProps {
  onDismiss: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({
  id,
  type,
  title,
  message,
  duration = 4000,
  onPress,
  onDismiss,
}) => {
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate in
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss
    const timer = setTimeout(() => {
      dismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDismiss(id);
    });
  };

  const getToastConfig = () => {
    switch (type) {
      case 'success':
        return {
          backgroundColor: colors.success,
          icon: 'checkmark-circle' as const,
          iconColor: colors.white,
        };
      case 'error':
        return {
          backgroundColor: colors.error,
          icon: 'close-circle' as const,
          iconColor: colors.white,
        };
      case 'warning':
        return {
          backgroundColor: colors.warning,
          icon: 'warning' as const,
          iconColor: colors.white,
        };
      case 'info':
        return {
          backgroundColor: colors.info,
          icon: 'information-circle' as const,
          iconColor: colors.white,
        };
      default:
        return {
          backgroundColor: colors.primary,
          icon: 'information-circle' as const,
          iconColor: colors.white,
        };
    }
  };

  const config = getToastConfig();

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          transform: [{ translateY }],
          opacity,
          backgroundColor: config.backgroundColor,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.toastContent}
        onPress={onPress}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`${title}${message ? `: ${message}` : ''}`}
      >
        <View style={styles.toastIcon}>
          <Ionicons name={config.icon} size={20} color={config.iconColor} />
        </View>
        
        <View style={styles.toastText}>
          <Text style={styles.toastTitle}>{title}</Text>
          {message && <Text style={styles.toastMessage}>{message}</Text>}
        </View>
        
        <TouchableOpacity
          style={styles.dismissButton}
          onPress={dismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss notification"
        >
          <Ionicons name="close" size={16} color={config.iconColor} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
};

interface ToastContainerProps {
  toasts: ToastProps[];
  onDismiss: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <SafeAreaView style={styles.container} pointerEvents="box-none">
      <View style={styles.toastList}>
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            {...toast}
            onDismiss={onDismiss}
          />
        ))}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    pointerEvents: 'box-none',
  },
  toastList: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  toast: {
    borderRadius: borderRadius.lg,
    ...shadows.lg,
    marginBottom: spacing.sm,
  },
  toastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    minHeight: 60,
  },
  toastIcon: {
    marginRight: spacing.md,
  },
  toastText: {
    flex: 1,
  },
  toastTitle: {
    fontFamily: typography.medium,
    fontSize: typography.base,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  toastMessage: {
    fontFamily: typography.regular,
    fontSize: typography.sm,
    color: colors.white,
    opacity: 0.9,
    lineHeight: typography.lineHeight.normal * typography.sm,
  },
  dismissButton: {
    padding: spacing.xs,
    marginLeft: spacing.sm,
  },
});

export default ToastContainer;
