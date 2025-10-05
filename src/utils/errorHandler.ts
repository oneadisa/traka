import { Alert } from 'react-native';

// Error types
export enum ErrorType {
  STORAGE = 'STORAGE',
  NETWORK = 'NETWORK',
  VALIDATION = 'VALIDATION',
  PERMISSION = 'PERMISSION',
  UNKNOWN = 'UNKNOWN',
}

// Error interface
export interface AppError {
  type: ErrorType;
  message: string;
  code?: string;
  details?: any;
  timestamp: Date;
}

// Error messages
export const ERROR_MESSAGES = {
  STORAGE_SAVE_FAILED: 'Failed to save data. Please try again.',
  STORAGE_LOAD_FAILED: 'Failed to load data. Please restart the app.',
  STORAGE_DELETE_FAILED: 'Failed to delete data. Please try again.',
  NETWORK_UNAVAILABLE: 'No internet connection. Please check your network.',
  NETWORK_TIMEOUT: 'Request timed out. Please try again.',
  VALIDATION_INVALID_AMOUNT: 'Please enter a valid amount.',
  VALIDATION_INVALID_DATE: 'Please enter a valid date.',
  VALIDATION_REQUIRED_FIELD: 'This field is required.',
  PERMISSION_DENIED: 'Permission denied. Please enable in settings.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

// Create error object
export const createError = (
  type: ErrorType,
  message: string,
  code?: string,
  details?: any
): AppError => ({
  type,
  message,
  code,
  details,
  timestamp: new Date(),
});

// Error handler class
export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorLog: AppError[] = [];
  private maxLogSize = 100;

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  // Handle error with appropriate action
  handleError(error: Error | AppError, showToast: boolean = true): void {
    const appError = this.isAppError(error) ? error : this.convertToAppError(error);
    
    // Log error
    this.logError(appError);
    
    // Show user-friendly message
    if (showToast) {
      this.showErrorToast(appError);
    }
    
    // Log to console for debugging
    console.error('Error handled:', appError);
  }

  // Convert native Error to AppError
  private convertToAppError(error: Error): AppError {
    let type = ErrorType.UNKNOWN;
    let message = error.message || ERROR_MESSAGES.UNKNOWN_ERROR;
    let code: string | undefined;

    // Determine error type based on message or name
    if (error.message.includes('storage') || error.message.includes('AsyncStorage')) {
      type = ErrorType.STORAGE;
      message = ERROR_MESSAGES.STORAGE_SAVE_FAILED;
    } else if (error.message.includes('network') || error.message.includes('fetch')) {
      type = ErrorType.NETWORK;
      message = ERROR_MESSAGES.NETWORK_UNAVAILABLE;
    } else if (error.message.includes('validation') || error.message.includes('invalid')) {
      type = ErrorType.VALIDATION;
      message = ERROR_MESSAGES.VALIDATION_REQUIRED_FIELD;
    } else if (error.message.includes('permission') || error.message.includes('denied')) {
      type = ErrorType.PERMISSION;
      message = ERROR_MESSAGES.PERMISSION_DENIED;
    }

    return createError(type, message, code, { originalError: error });
  }

  // Check if error is AppError
  private isAppError(error: any): error is AppError {
    return error && typeof error === 'object' && 'type' in error && 'message' in error;
  }

  // Log error to internal log
  private logError(error: AppError): void {
    this.errorLog.push(error);
    
    // Keep log size manageable
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(-this.maxLogSize);
    }
  }

  // Show error toast (placeholder - will be implemented with toast system)
  private showErrorToast(error: AppError): void {
    // For now, use Alert as fallback
    Alert.alert('Error', error.message, [{ text: 'OK' }]);
  }

  // Get error log
  getErrorLog(): AppError[] {
    return [...this.errorLog];
  }

  // Clear error log
  clearErrorLog(): void {
    this.errorLog = [];
  }

  // Get errors by type
  getErrorsByType(type: ErrorType): AppError[] {
    return this.errorLog.filter(error => error.type === type);
  }

  // Get recent errors
  getRecentErrors(count: number = 10): AppError[] {
    return this.errorLog.slice(-count);
  }
}

// Global error handler instance
export const errorHandler = ErrorHandler.getInstance();

// Utility functions for common error scenarios
export const handleStorageError = (error: any, operation: 'save' | 'load' | 'delete'): void => {
  let message = ERROR_MESSAGES.STORAGE_SAVE_FAILED;
  
  switch (operation) {
    case 'load':
      message = ERROR_MESSAGES.STORAGE_LOAD_FAILED;
      break;
    case 'delete':
      message = ERROR_MESSAGES.STORAGE_DELETE_FAILED;
      break;
  }
  
  const appError = createError(ErrorType.STORAGE, message, operation, error);
  errorHandler.handleError(appError);
};

export const handleValidationError = (field: string, value: any): void => {
  let message = ERROR_MESSAGES.VALIDATION_REQUIRED_FIELD;
  
  if (field === 'amount') {
    message = ERROR_MESSAGES.VALIDATION_INVALID_AMOUNT;
  } else if (field === 'date') {
    message = ERROR_MESSAGES.VALIDATION_INVALID_DATE;
  }
  
  const appError = createError(ErrorType.VALIDATION, message, field, { field, value });
  errorHandler.handleError(appError);
};

export const handleNetworkError = (error: any): void => {
  const message = error.message?.includes('timeout') 
    ? ERROR_MESSAGES.NETWORK_TIMEOUT 
    : ERROR_MESSAGES.NETWORK_UNAVAILABLE;
    
  const appError = createError(ErrorType.NETWORK, message, 'network', error);
  errorHandler.handleError(appError);
};

// Async error wrapper
export const withErrorHandling = <T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  errorMessage?: string
) => {
  return async (...args: T): Promise<R | null> => {
    try {
      return await fn(...args);
    } catch (error) {
      if (errorMessage) {
        const appError = createError(ErrorType.UNKNOWN, errorMessage, 'async_wrapper', error);
        errorHandler.handleError(appError);
      } else {
        errorHandler.handleError(error as Error);
      }
      return null;
    }
  };
};

// Sync error wrapper
export const withSyncErrorHandling = <T extends any[], R>(
  fn: (...args: T) => R,
  errorMessage?: string
) => {
  return (...args: T): R | null => {
    try {
      return fn(...args);
    } catch (error) {
      if (errorMessage) {
        const appError = createError(ErrorType.UNKNOWN, errorMessage, 'sync_wrapper', error);
        errorHandler.handleError(appError);
      } else {
        errorHandler.handleError(error as Error);
      }
      return null;
    }
  };
};
