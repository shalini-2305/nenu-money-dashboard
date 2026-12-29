export type AccountType = 'bank' | 'card';

export type TransactionDirection = 'in' | 'out' | 'transfer';

export const CATEGORIES = [
  'Income',
  'Rent',
  'Groceries',
  'Eating out',
  'Transport',
  'Shopping',
  'Travel',
  'Bills',
  'Subscriptions',
  'Health',
  'Entertainment',
  'Investments',
  'Education',
  'Other',
  'Transfer',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface TransactionRecord {
  /** Deterministic unique ID: `bank:<refNo>` or `card:<id>` */
  id: string;
  account: AccountType;
  /** ISO date YYYY-MM-DD */
  date: string;
  /** YYYY-MM */
  month: string;
  description: string;
  direction: TransactionDirection;
  /** Positive amount in INR (2 decimal places) */
  amount: number;
  /** True for card refunds or failed UPI reversals that offset expenses */
  isRefund: boolean;
  /** Original label from source (e.g. credit card label), if any */
  sourceLabel: string | null;
  category: Category;
  /** Preserved across reloads when the user edits a category */
  categoryOverridden: boolean;
}

export interface MonthlyPoint {
  month: string;
  label: string;
  income: number;
  expenses: number;
}

export interface CategoryBreakdown {
  category: Category;
  amount: number;
}

export interface DashboardResponse {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  monthly: MonthlyPoint[];
  byCategory: CategoryBreakdown[];
  lastLoadedAt: string | null;
  availableMonths: { value: string; label: string }[];
  categories: readonly Category[];
}

export interface TransactionsQuery {
  account?: 'all' | AccountType;
  from?: string;
  to?: string;
  month?: string;
  category?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface TransactionsResponse {
  items: TransactionRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ReloadResponse {
  lastLoadedAt: string;
  totalTransactions: number;
  bankCount: number;
  cardCount: number;
  duplicatesSkipped: number;
  nonTransactionRowsSkipped: number;
}
