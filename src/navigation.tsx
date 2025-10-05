import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { CompositeNavigationProp } from "@react-navigation/native";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Home,
  Receipt,
  BarChart3,
  Settings,
  HandCoins,
} from "lucide-react-native";
import { useStore } from "./store";
import { STORAGE_KEYS } from "./constants";
import { typography, shadows } from "./styles/globalStyles";
import { useTheme } from "./contexts/ThemeContext";

// Screen imports
import OnboardingScreen from "./screens/OnboardingScreen";
import HomeScreen from "./screens/tabs/HomeScreen";
import ExpensesScreen from "./screens/tabs/ExpensesScreen";
import StatsScreen from "./screens/tabs/StatsScreen";
import SettingsScreen from "./screens/tabs/SettingsScreen";
import ExpenseDetailsScreen from "./screens/ExpenseDetailsScreen";
import CategoriesScreen from "./screens/CategoriesScreen";
import AddEditExpenseModal from "./screens/modals/AddEditExpenseModal";
import FilterModal from "./screens/modals/FilterModal";
import CategoryEditorModal from "./screens/modals/CategoryEditorModal";
import ExportReportModal from "./screens/modals/ExportReportModal";
import ReminderSetupModal from "./screens/modals/ReminderSetupModal";
import ReminderSetupScreen from "./screens/ReminderSetupScreen";
import AuthModal from "./screens/modals/AuthModal";

// Auth screen imports
import SignInScreen from "./screens/auth/SignInScreen";
import SignUpScreen from "./screens/auth/SignUpScreen";
import LockScreen from "./screens/auth/LockScreen";

// User management screen
import UserManagementScreen from "./screens/UserManagementScreen";

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  SignIn: undefined;
  SignUp: undefined;
  Lock: undefined;
  Onboarding: undefined;
  Main: undefined;
  ExpenseDetails: { expenseId: string };
  Categories: undefined;
  AddEditExpense: { expenseId?: string } | undefined;
  Filter: undefined;
  CategoryEditor: { categoryId?: string } | undefined;
  ExportReport: undefined;
  ReminderSetup: undefined;
  UserManagement: undefined;
};

export type MainStackParamList = {
  Tabs: undefined;
  ExpenseDetails: { expenseId: string };
  Categories: undefined;
  AddEditExpense: { expenseId?: string } | undefined;
  Filter: undefined;
  CategoryEditor: { categoryId?: string } | undefined;
  ExportReport: undefined;
  ReminderSetup: undefined;
  Auth: undefined;
  UserManagement: undefined;
};

export type TabParamList = {
  Home: undefined;
  Expenses: undefined;
  Stats: undefined;
  Settings: undefined;
};

export type TabScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList>,
  NativeStackNavigationProp<MainStackParamList>
>;

const Stack = createNativeStackNavigator<RootStackParamList>();
const MainStack = createNativeStackNavigator<MainStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function TabNavigator() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const iconProps = {
            size: size,
            color: color,
            strokeWidth: focused ? 2.5 : 2,
          };

          switch (route.name) {
            case "Home":
              return <Home {...iconProps} />;
            case "Expenses":
              return <HandCoins {...iconProps} />;
            case "Stats":
              return <BarChart3 {...iconProps} />;
            case "Settings":
              return <Settings {...iconProps} />;
            default:
              return <Home {...iconProps} />;
          }
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1,
          borderTopColor: theme.colors.borderLight,
          paddingBottom: 8,
          paddingTop: 8,
          height: 85,
          ...shadows.lg,
          elevation: 8,
        },
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.textInverse,
        headerTitleStyle: {
          fontFamily: typography.bold,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Home", headerShown: false }}
      />
      <Tab.Screen
        name="Expenses"
        component={ExpensesScreen}
        options={{ title: "Expenses", headerShown: false }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{ title: "Statistics", headerShown: false }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: "Settings", headerShown: false }}
      />
    </Tab.Navigator>
  );
}

function MainStackNavigator() {
  const { theme } = useTheme();

  return (
    <MainStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.textInverse,
        headerTitleStyle: {
          fontFamily: typography.bold,
        },
        gestureEnabled: true,
        gestureDirection: "horizontal",
      }}
    >
      <MainStack.Screen
        name="Tabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <MainStack.Screen
        name="ExpenseDetails"
        component={ExpenseDetailsScreen}
        options={{
          title: "Expense Details",
          headerShown: false,
          gestureEnabled: true,
          gestureDirection: "horizontal",
        }}
      />
      <MainStack.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{
          title: "Categories",
          headerShown: false,
          gestureEnabled: true,
          gestureDirection: "horizontal",
        }}
      />
      <MainStack.Screen
        name="AddEditExpense"
        component={AddEditExpenseModal}
        options={{
          presentation: "modal",
          title: "Add Expense",
          headerShown: false,
        }}
      />
      <MainStack.Screen
        name="Filter"
        component={FilterModal}
        options={{
          presentation: "modal",
          title: "Filter Expenses",
          headerShown: false,
        }}
      />
      <MainStack.Screen
        name="CategoryEditor"
        component={CategoryEditorModal}
        options={{
          presentation: "modal",
          title: "Edit Category",
          headerShown: false,
        }}
      />
      <MainStack.Screen
        name="ExportReport"
        component={ExportReportModal}
        options={{
          presentation: "modal",
          title: "Export Report",
          headerShown: false,
        }}
      />
      <MainStack.Screen
        name="ReminderSetup"
        component={ReminderSetupScreen}
        options={{
          presentation: "modal",
          title: "Setup Reminders",
          headerShown: false,
        }}
      />
      <MainStack.Screen
        name="Auth"
        component={AuthModal}
        options={{
          presentation: "modal",
          title: "Authentication",
          headerShown: false,
        }}
      />
      <MainStack.Screen
        name="UserManagement"
        component={UserManagementScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
          gestureDirection: "horizontal",
        }}
      />
    </MainStack.Navigator>
  );
}

function AuthStackNavigator() {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.textInverse,
        headerTitleStyle: {
          fontFamily: typography.bold,
        },
        gestureEnabled: true,
        gestureDirection: "horizontal",
      }}
    >
      <Stack.Screen
        name="SignIn"
        component={SignInScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
          gestureDirection: "horizontal",
        }}
      />
      <Stack.Screen
        name="SignUp"
        component={SignUpScreen}
        options={{
          headerShown: false,
          gestureEnabled: true,
          gestureDirection: "horizontal",
        }}
      />
    </Stack.Navigator>
  );
}

export default function Navigation() {
  const [isOnboardingComplete, setIsOnboardingComplete] = useState<
    boolean | null
  >(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [needsLockScreen, setNeedsLockScreen] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  const {
    user,
    isAuthenticated: storeAuthenticated,
    settings,
    initializeAuth,
  } = useStore();
  const { theme } = useTheme();

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    setIsAuthenticated(storeAuthenticated);
  }, [storeAuthenticated]);

  useEffect(() => {
    if (user && settings?.biometricLock) {
      setNeedsLockScreen(true);
    } else {
      setNeedsLockScreen(false);
    }
  }, [user, settings?.biometricLock]);

  const initializeApp = async () => {
    try {
      await initializeAuth();

      const cachedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      const isUserAuthenticated = !!cachedUser;
      setIsAuthenticated(isUserAuthenticated);

      if (isUserAuthenticated) {
        const seenOnboarding = await AsyncStorage.getItem(
          STORAGE_KEYS.SEEN_ONBOARDING
        );
        setIsOnboardingComplete(seenOnboarding === "true");
      } else {
        setIsOnboardingComplete(false);
      }

      setIsInitialized(true);
    } catch (error) {
      console.error("Error initializing app:", error);
      setIsOnboardingComplete(false);
      setIsAuthenticated(false);
      setIsInitialized(true);
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SEEN_ONBOARDING, "true");
      setIsOnboardingComplete(true);
    } catch (error) {
      console.error("Error completing onboarding:", error);
    }
  };

  // Show loading screen while checking status
  if (
    !isInitialized ||
    isOnboardingComplete === null ||
    isAuthenticated === null
  ) {
    return null; // You could add a loading screen here
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.primary,
          },
          headerTintColor: theme.colors.textInverse,
          headerTitleStyle: {
            fontFamily: typography.bold,
          },
          gestureEnabled: true,
          gestureDirection: "horizontal",
        }}
      >
        {!isOnboardingComplete ? (
          // Show onboarding first - before authentication
          <Stack.Screen
            name="Onboarding"
            options={{
              headerShown: false,
              gestureEnabled: false, // Disable swipe back on onboarding
            }}
          >
            {(props) => (
              <OnboardingScreen {...props} onComplete={completeOnboarding} />
            )}
          </Stack.Screen>
        ) : !isAuthenticated ? (
          <Stack.Screen
            name="Auth"
            component={AuthStackNavigator}
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />
        ) : needsLockScreen ? (
          <Stack.Screen
            name="Lock"
            component={LockScreen}
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />
        ) : (
          <Stack.Screen
            name="Main"
            component={MainStackNavigator}
            options={{
              headerShown: false,
              gestureEnabled: true,
              gestureDirection: "horizontal",
            }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
