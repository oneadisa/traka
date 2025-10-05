// Type aliases
export type UUID = string;
export type ISODate = string;

// Main data types
export interface Expense {
  id: UUID;
  title: string;
  amount: number;
  currency: string;
  categoryId: UUID;
  date: ISODate;
  notes?: string;
  paymentMethod?: "cash" | "card" | "transfer" | "wallet" | "other";
  tags?: string[];
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Category {
  id: UUID;
  name: string;
  icon?: string;
  color?: string;
  isDefault?: boolean;
  order?: number;
}

export interface Settings {
  currency: string;
  firstDayOfWeek: 0 | 1;
  theme: "system" | "light" | "dark";
  reminderEnabled: boolean;
  reminderTime?: string;
  reminderMessage?: string;
  biometricLock?: boolean;
  exportFormat?: "pdf" | "csv";
  developerMode?: boolean;
}

export interface Filters {
  from?: ISODate;
  to?: ISODate;
  categoryIds?: UUID[];
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}

export interface Budget {
  id: UUID;
  period: "monthly" | "weekly";
  amount: number;
  categoryId?: UUID;
  startDate: ISODate;
  endDate: ISODate;
}

export interface User {
  uid: string;
  email: string | null;
  authType: "local" | "google";
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LocalUser {
  uid: string;
  email: string;
  passwordHash: string;
  authType: "local";
  createdAt: string;
}

// User-specific data container
export interface UserData {
  userId: string;
  expenses: Expense[];
  categories: Category[];
  settings: Settings;
  budgets: Budget[];
  lastUpdated: string;
}

export interface UserDataState {
  currentUserData: UserData | null;
  allUsersData: Record<string, UserData>;
}

export interface NotificationSettings {
  enabled: boolean;
  time: string;
  message: string;
  deepLinkAction: "addExpense" | "viewExpenses" | "viewStats";
}

export type BudgetPeriod = "monthly" | "weekly";

export interface AccountVerificationRequest {
  bank_code: string;
  account_number: string;
}

export interface AccountVerificationResponse {
  status: "verified" | "error";
  bank_code?: string;
  account_number?: string;
  account_name?: string;
  error?: "invalid_input" | "name_mismatch_or_not_found";
}

export interface BankInfo {
  code: string;
  name: string;
}

export interface TransactionSimulationRequest {
  bank_code: string;
  account_number: string;
  amount: number;
  currency?: string;
  merchant?: {
    name: string;
    category: string;
  };
  note?: string;
}

export interface TransactionSimulationResponse {
  event: "transaction.created";
  id: string;
  account_id: string;
  posted_at: string;
  amount: number;
  currency: string;
  account_number: string;
  bank_code: string;
  account_name: string;
  merchant?: {
    name: string;
    category: string;
  };
  description?: string;
  pending: boolean;
}

export interface Merchant {
  name: string;
  category: string;
}
