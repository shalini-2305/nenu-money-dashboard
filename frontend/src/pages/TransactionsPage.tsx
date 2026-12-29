import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import {
  fetchDashboard,
  fetchTransactions,
  updateTransactionCategory,
} from '../services/api';
import type {
  AccountFilter,
  MonthOption,
  TransactionsResponse,
} from '../types/finance';
import { formatDisplayDate, formatINR } from '../utils/formatCurrency';

const PAGE_SIZE = 50;

export function TransactionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const account = (searchParams.get('account') as AccountFilter) || 'all';
  const month = searchParams.get('month') ?? '';
  const from = searchParams.get('from') ?? '';
  const to = searchParams.get('to') ?? '';
  const category = searchParams.get('category') ?? 'All';
  const search = searchParams.get('search') ?? '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [months, setMonths] = useState<MonthOption[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [data, setData] = useState<TransactionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    fetchDashboard({ account: 'all' })
      .then((res) => {
        setMonths(res.availableMonths);
        setCategories(res.categories);
      })
      .catch(() => {
        // Non-blocking metadata load
      });
  }, []);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchTransactions({
        account,
        month: month || undefined,
        from: from || undefined,
        to: to || undefined,
        category,
        search,
        page,
        pageSize: PAGE_SIZE,
      });
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load transactions',
      );
    } finally {
      setLoading(false);
    }
  }, [account, month, from, to, category, search, page]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === 'all' || val === 'All') {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    setSearchParams(next);
  };

  // Debounce search input updates
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        updateParam({ search: searchInput || null, page: '1' });
      }
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleCategoryChange = async (id: string, nextCategory: string) => {
    setSavingId(id);
    setError(null);
    try {
      const updated = await updateTransactionCategory(id, nextCategory);
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) =>
                item.id === id ? updated : item,
              ),
            }
          : prev,
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update category',
      );
    } finally {
      setSavingId(null);
    }
  };

  const total = data?.total ?? 0;
  const startIdx = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(total, page * PAGE_SIZE);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Transactions
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Filter, search, and recategorize transactions in place.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by month"
            value={month}
            onChange={(e) =>
              updateParam({
                month: e.target.value || null,
                from: null,
                to: null,
                page: '1',
              })
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-400 focus:outline-none"
          >
            <option value="">All months</option>
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by account"
            value={account}
            onChange={(e) =>
              updateParam({ account: e.target.value, page: '1' })
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-400 focus:outline-none"
          >
            <option value="all">All accounts</option>
            <option value="bank">Bank</option>
            <option value="card">Card</option>
          </select>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) =>
              updateParam({ category: e.target.value, page: '1' })
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-400 focus:outline-none"
          >
            <option value="All">Category: All</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {(month || from || to || account !== 'all' || category !== 'All' || search) && (
            <button
              type="button"
              onClick={() => setSearchParams(new URLSearchParams())}
              className="rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search description"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">In</th>
                <th className="px-4 py-3 text-right">Out</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading && !data ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Loading transactions...
                  </td>
                </tr>
              ) : (data?.items.length ?? 0) === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No transactions match the current filters.
                  </td>
                </tr>
              ) : (
                data?.items.map((tx) => {
                  const isInflow =
                    tx.direction === 'in' ||
                    (tx.direction === 'transfer' && tx.isRefund);
                  return (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatDisplayDate(tx.date)}
                      </td>
                      <td className="max-w-md truncate px-4 py-3 font-medium text-slate-900">
                        {tx.description}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {tx.account === 'bank' ? 'Bank' : 'Card'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="inline-flex items-center gap-2">
                          <select
                            aria-label={`Category for ${tx.description}`}
                            value={tx.category}
                            disabled={savingId === tx.id}
                            onChange={(e) =>
                              handleCategoryChange(tx.id, e.target.value)
                            }
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-slate-400 focus:outline-none disabled:opacity-60"
                          >
                            {categories.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                          {tx.categoryOverridden && (
                            <span
                              className="h-2 w-2 rounded-full bg-teal-600"
                              title="Category changed by user"
                            />
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-emerald-700">
                        {isInflow ? formatINR(tx.amount, true) : ''}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-slate-800">
                        {!isInflow ? formatINR(tx.amount, true) : ''}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer legend + pagination */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-teal-600" />
            <span>
              A category the user changed. The change stays after the next load.
            </span>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <span className="tabular-nums">
              {startIdx} to {endIdx} of {total}
            </span>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateParam({ page: String(page - 1) })}
                aria-label="Previous page"
                className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={!data || page >= data.totalPages}
                onClick={() => updateParam({ page: String(page + 1) })}
                aria-label="Next page"
                className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
