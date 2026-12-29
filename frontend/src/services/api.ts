import type {
  AccountFilter,
  DashboardResponse,
  ReloadResponse,
  TransactionRecord,
  TransactionsResponse,
} from '../types/finance';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    ...init,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export function fetchDashboard(params: {
  account: AccountFilter;
  from?: string;
  to?: string;
}): Promise<DashboardResponse> {
  const qs = new URLSearchParams();
  if (params.account) qs.set('account', params.account);
  if (params.from) qs.set('from', params.from);
  if (params.to) qs.set('to', params.to);
  return request<DashboardResponse>(`/dashboard?${qs.toString()}`);
}

export function fetchTransactions(params: {
  account: AccountFilter;
  month?: string;
  from?: string;
  to?: string;
  category?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<TransactionsResponse> {
  const qs = new URLSearchParams();
  if (params.account) qs.set('account', params.account);
  if (params.month) qs.set('month', params.month);
  if (params.from) qs.set('from', params.from);
  if (params.to) qs.set('to', params.to);
  if (params.category && params.category !== 'All') {
    qs.set('category', params.category);
  }
  if (params.search?.trim()) qs.set('search', params.search.trim());
  if (params.page) qs.set('page', String(params.page));
  if (params.pageSize) qs.set('pageSize', String(params.pageSize));
  return request<TransactionsResponse>(`/transactions?${qs.toString()}`);
}

export function updateTransactionCategory(
  id: string,
  category: string,
): Promise<TransactionRecord> {
  return request<TransactionRecord>(
    `/transactions/${encodeURIComponent(id)}/category`,
    {
      method: 'PATCH',
      body: JSON.stringify({ category }),
    },
  );
}

export function reloadData(): Promise<ReloadResponse> {
  return request<ReloadResponse>('/reload', { method: 'POST' });
}
