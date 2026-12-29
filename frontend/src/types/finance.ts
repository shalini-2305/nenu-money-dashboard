import type { LucideIcon } from 'lucide-react';

export type AccountFilter = 'all' | 'bank' | 'card';

export type SummaryTone = 'income' | 'expense' | 'balance';

export interface SummaryMetric {
  id: string;
  label: string;
  amount: number;
  tone: SummaryTone;
  icon: LucideIcon;
  prefixSign?: boolean;
}

export interface TransactionRecord {
  id: string;
  account: 'bank' | 'card';
  date: string;
  month: string;
  description: string;
  direction: 'in' | 'out' | 'transfer';
  amount: number;
  isRefund: boolean;
  sourceLabel: string | null;
  category: string;
  categoryOverridden: boolean;
}

export interface MonthlyPoint {
  month: string;
  label: string;
  income: number;
  expenses: number;
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
}

export interface MonthOption {
  value: string;
  label: string;
}

export interface DashboardResponse {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  monthly: MonthlyPoint[];
  byCategory: CategoryBreakdown[];
  lastLoadedAt: string | null;
  availableMonths: MonthOption[];
  categories: string[];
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
