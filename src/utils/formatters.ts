import { Settings } from '../types';

// Currency formatting using Intl.NumberFormat (always NGN)
export const formatCurrency = (amount: number, settings?: Settings): string => {
  try {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (error) {
    console.error('Error formatting currency:', error);
    // Fallback formatting
    return `₦ ${amount.toLocaleString()}`;
  }
};

// Number formatting with locale support
export const formatNumber = (value: number, settings: Settings): string => {
  try {
    return new Intl.NumberFormat('en-NG', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
  } catch (error) {
    console.error('Error formatting number:', error);
    return value.toLocaleString();
  }
};

// Date formatting using Intl.DateTimeFormat
export const formatDate = (date: Date | string, settings: Settings, format: 'short' | 'medium' | 'long' = 'medium'): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    const formatOptions: Intl.DateTimeFormatOptions = {
      short: {
        month: 'short',
        day: 'numeric',
      },
      medium: {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      },
      long: {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      },
    };

    return new Intl.DateTimeFormat('en-NG', formatOptions[format]).format(dateObj);
  } catch (error) {
    console.error('Error formatting date:', error);
    // Fallback formatting
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString();
  }
};

// Time formatting
export const formatTime = (date: Date | string, settings: Settings): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    return new Intl.DateTimeFormat('en-NG', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(dateObj);
  } catch (error) {
    console.error('Error formatting time:', error);
    // Fallback formatting
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleTimeString();
  }
};

// Relative time formatting (e.g., "2 hours ago")
export const formatRelativeTime = (date: Date | string, settings: Settings): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 2592000) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days !== 1 ? 's' : ''} ago`;
    } else {
      return formatDate(dateObj, settings, 'short');
    }
  } catch (error) {
    console.error('Error formatting relative time:', error);
    return 'Unknown time';
  }
};

// Percentage formatting
export const formatPercentage = (value: number, decimals: number = 1): string => {
  try {
    return new Intl.NumberFormat('en-NG', {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value / 100);
  } catch (error) {
    console.error('Error formatting percentage:', error);
    return `${value.toFixed(decimals)}%`;
  }
};

// File size formatting
export const formatFileSize = (bytes: number): string => {
  try {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return new Intl.NumberFormat('en-NG', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }).format(size) + ' ' + units[unitIndex];
  } catch (error) {
    console.error('Error formatting file size:', error);
    return `${bytes} B`;
  }
};

// Compact number formatting (e.g., 1.2K, 1.5M)
export const formatCompactNumber = (value: number): string => {
  try {
    return new Intl.NumberFormat('en-NG', {
      notation: 'compact',
      compactDisplay: 'short',
    }).format(value);
  } catch (error) {
    console.error('Error formatting compact number:', error);
    return value.toLocaleString();
  }
};

// Currency symbol helper
export const getCurrencySymbol = (currency: string): string => {
  try {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(0).replace(/\d/g, '').trim();
  } catch (error) {
    console.error('Error getting currency symbol:', error);
    return currency;
  }
};

// Validate currency code
export const isValidCurrency = (currency: string): boolean => {
  try {
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
    }).format(0);
    return true;
  } catch (error) {
    return false;
  }
};

// Get supported currencies
export const getSupportedCurrencies = (): string[] => {
  // Common currencies for expense tracking
  return [
    'NGN', // Nigerian Naira
    'USD', // US Dollar
    'EUR', // Euro
    'GBP', // British Pound
    'CAD', // Canadian Dollar
    'AUD', // Australian Dollar
    'JPY', // Japanese Yen
    'CHF', // Swiss Franc
    'CNY', // Chinese Yuan
    'INR', // Indian Rupee
    'BRL', // Brazilian Real
    'ZAR', // South African Rand
    'GHS', // Ghanaian Cedi
    'KES', // Kenyan Shilling
    'EGP', // Egyptian Pound
  ];
};
