import Constants from 'expo-constants';
import { BankInfo } from './types';

// Environment variables from app.json extra config
const getEnvVar = (key: string, fallback: string): string => {
  return Constants.expoConfig?.extra?.[key] || fallback;
};

// Storage keys for AsyncStorage
export const STORAGE_KEYS = {
  // User-specific data storage
  USER_DATA: '@et/userData', // Main container for all user data
  CURRENT_USER: '@et/currentUser', // Currently logged in user
  USERS_LIST: '@et/usersList', // List of all registered users
  
  // Legacy keys (for migration)
  EXPENSES: '@et/expenses',
  CATEGORIES: '@et/categories',
  SETTINGS: '@et/settings',
  BUDGETS: '@et/budgets',
  FILTERS: '@et/filters',
  USER: '@et/user',
  PIN: '@et/pin',
  SEEN_ONBOARDING: '@et/seenOnboarding',
} as const;

// Default values
export const DEFAULT_CURRENCY = getEnvVar('defaultCurrency', 'NGN');
export const DEFAULT_THEME = 'system' as const;
export const DEFAULT_EXPORT_FORMAT = 'pdf' as const;
export const DEFAULT_FIRST_DAY_OF_WEEK = 1; // Monday

// App constants
export const APP_NAME = 'Traka';
export const APP_VERSION = '1.0.0';

// Date formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  INPUT: 'yyyy-MM-dd',
  TIME: 'HH:mm',
  FULL: 'yyyy-MM-dd HH:mm:ss',
} as const;

// Validation limits
export const LIMITS = {
  MAX_AMOUNT: 999999999,
  MIN_AMOUNT: 0.01,
  MAX_TITLE_LENGTH: 100,
  MAX_NOTES_LENGTH: 500,
  MAX_TAGS: 10,
  MAX_TAG_LENGTH: 20,
  MIN_PASSWORD_LENGTH: 6,
  PIN_LENGTH: 6,
} as const;

// Authentication errors
export const AUTH_ERRORS = {
  INVALID_EMAIL: 'Invalid email format',
  WEAK_PASSWORD: 'Password must be at least 6 characters',
  PASSWORD_MISMATCH: 'Passwords do not match',
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_IN_USE: 'Email is already in use',
  USER_NOT_FOUND: 'No account found with this email',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  PIN_MISMATCH: 'Invalid PIN',
  PIN_TOO_SHORT: 'PIN must be at least 4 digits',
  PIN_TOO_LONG: 'PIN must be at most 6 digits',
} as const;

export type AuthError = typeof AUTH_ERRORS[keyof typeof AUTH_ERRORS];

// Account verification constants
// To update these URLs, modify the values in app.json under expo.extra
export const VERIFY_URL = getEnvVar('verifyUrl', 'https://eo5uwziqrmkogyx.m.pipedream.net');

// Transaction simulation constants
// To update these URLs, modify the values in app.json under expo.extra
export const FIRE_TXN_URL = getEnvVar('fireTxnUrl', 'https://eonv3tkkpcjm3b6.m.pipedream.net');

export const NIGERIAN_BANKS: BankInfo[] = [
  { code: '058', name: 'GTBank' },
  { code: '044', name: 'Access Bank' },
  { code: '011', name: 'First Bank' },
  { code: '014', name: 'Afribank' },
  { code: '023', name: 'Citibank' },
  { code: '050', name: 'Ecobank' },
  { code: '070', name: 'Fidelity Bank' },
  { code: '214', name: 'First City Monument Bank' },
  { code: '221', name: 'Stanbic IBTC' },
  { code: '232', name: 'Union Bank' },
  { code: '033', name: 'United Bank for Africa' },
  { code: '032', name: 'Union Bank' },
  { code: '215', name: 'Unity Bank' },
  { code: '035', name: 'Wema Bank' },
  { code: '057', name: 'Zenith Bank' },
];

export const ACCOUNT_VERIFICATION_ERRORS = {
  INVALID_INPUT: 'Invalid bank code or account number format',
  ACCOUNT_NOT_FOUND: 'Account not found or name mismatch',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  INVALID_BANK_CODE: 'Bank code must be 3 digits',
  INVALID_ACCOUNT_NUMBER: 'Account number must be 10 digits',
} as const;
