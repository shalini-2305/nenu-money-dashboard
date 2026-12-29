import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Search,
  Tag,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardFooter,
  Dropdown,
  Typography,
  type DropdownOption,
} from '../components/ui';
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

const ACCOUNT_OPTIONS: DropdownOption[] = [
  { value: 'all', label: 'All accounts' },
  { value: 'bank', label: 'Bank' },
  { value: 'card', label: 'Card' },
];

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

  const monthOptions: DropdownOption[] = [
    { value: '', label: 'All months' },
    ...months,
  ];
  const categoryFilterOptions: DropdownOption[] = [
    { value: 'All', label: 'All' },
    ...categories.map((cat) => ({ value: cat, label: cat })),
  ];
  const rowCategoryOptions: DropdownOption[] = categories.map((cat) => ({
    value: cat,
    label: cat,
  }));

  const hasActiveFilters = Boolean(
    month || from || to || account !== 'all' || category !== 'All' || search,
  );

  const total = data?.total ?? 0;
  const startIdx = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(total, page * PAGE_SIZE);

  return (
    <section className="space-y-4">
      <div>
        <Typography variant="page-title" as="h2">
          Transactions
        </Typography>
        <Typography variant="body" color="muted" className="mt-1">
          Filter, search, and recategorize transactions in place.
        </Typography>
      </div>

      {/* Filters Bar */}
      <Card
        variant="default"
        padding="sm"
        className="flex flex-col gap-3 overflow-visible lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <Dropdown
            ariaLabel="Filter by month"
            icon={Calendar}
            value={month}
            options={monthOptions}
            onChange={(val) =>
              updateParam({
                month: val || null,
                from: null,
                to: null,
                page: '1',
              })
            }
            className="min-w-[135px] flex-1 sm:flex-initial"
          />

          <Dropdown
            ariaLabel="Filter by account"
            icon={Landmark}
            value={account}
            options={ACCOUNT_OPTIONS}
            onChange={(val) => updateParam({ account: val, page: '1' })}
            className="min-w-[135px] flex-1 sm:flex-initial"
          />

          <Dropdown
            ariaLabel="Filter by category"
            icon={Tag}
            prefix="Category:"
            value={category}
            options={categoryFilterOptions}
            onChange={(val) => updateParam({ category: val, page: '1' })}
            className="w-full sm:w-auto sm:min-w-[165px]"
          />

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchParams(new URLSearchParams())}
            >
              Clear filters
            </Button>
          )}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search description"
            className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] pr-3 pl-9 text-sm text-[var(--text-primary)] shadow-[var(--shadow-xs)] placeholder:text-[var(--text-disabled)] focus:border-[var(--violet)] focus:ring-2 focus:ring-[var(--violet-soft)] focus:outline-none"
          />
        </div>
      </Card>

      {error && <Alert tone="error">{error}</Alert>}

      {/* Transactions Table */}
      <Card variant="default" padding="none" className="overflow-visible">
        {/* Desktop & Tablet Table (fits container without horizontal scroll) */}
        <div className="hidden md:block">
          <table className="w-full table-fixed divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50/80 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="w-[100px] px-3 py-3.5 lg:w-[112px] lg:px-4">
                  Date
                </th>
                <th className="w-auto px-3 py-3.5 lg:px-4">Description</th>
                <th className="w-[72px] px-3 py-3.5 lg:w-[82px] lg:px-4">
                  Account
                </th>
                <th className="w-[144px] px-3 py-3.5 lg:w-[164px] lg:px-4">
                  Category
                </th>
                <th className="w-[88px] px-3 py-3.5 text-right lg:w-[104px] lg:px-4">
                  In
                </th>
                <th className="w-[88px] px-3 py-3.5 text-right lg:w-[104px] lg:px-4">
                  Out
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading && !data ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    Loading transactions...
                  </td>
                </tr>
              ) : (data?.items.length ?? 0) === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-slate-500"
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
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-slate-600 tabular-nums lg:px-4 lg:text-sm">
                        {formatDisplayDate(tx.date)}
                      </td>
                      <td
                        className="truncate px-3 py-3 font-medium text-slate-900 lg:px-4"
                        title={tx.description}
                      >
                        {tx.description}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 lg:px-4">
                        <Badge
                          tone={tx.account === 'bank' ? 'brand' : 'balance'}
                          size="sm"
                        >
                          {tx.account === 'bank' ? 'Bank' : 'Card'}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 lg:px-4">
                        <div className="flex items-center gap-1.5">
                          <Dropdown
                            ariaLabel={`Category for ${tx.description}`}
                            size="sm"
                            value={tx.category}
                            options={rowCategoryOptions}
                            disabled={savingId === tx.id}
                            onChange={(val) => handleCategoryChange(tx.id, val)}
                            className="min-w-0 flex-1"
                          />
                          {tx.categoryOverridden && (
                            <span
                              className="h-2 w-2 shrink-0 rounded-full bg-[var(--violet)]"
                              title="Category changed by user"
                            />
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums text-[var(--success)] lg:px-4">
                        {isInflow ? formatINR(tx.amount, true) : ''}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums text-[var(--text-primary)] lg:px-4">
                        {!isInflow ? formatINR(tx.amount, true) : ''}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked List (no horizontal scroll on small screens) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {loading && !data ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              Loading transactions...
            </div>
          ) : (data?.items.length ?? 0) === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              No transactions match the current filters.
            </div>
          ) : (
            data?.items.map((tx) => {
              const isInflow =
                tx.direction === 'in' ||
                (tx.direction === 'transfer' && tx.isRefund);
              return (
                <div key={tx.id} className="space-y-2.5 px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 break-words text-sm font-medium text-slate-900">
                      {tx.description}
                    </p>
                    <span
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        isInflow
                          ? 'text-[var(--success)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {isInflow ? '+' : ''}
                      {formatINR(tx.amount, true)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 tabular-nums">
                        {formatDisplayDate(tx.date)}
                      </span>
                      <Badge
                        tone={tx.account === 'bank' ? 'brand' : 'balance'}
                        size="sm"
                      >
                        {tx.account === 'bank' ? 'Bank' : 'Card'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Dropdown
                        ariaLabel={`Category for ${tx.description}`}
                        size="sm"
                        align="right"
                        value={tx.category}
                        options={rowCategoryOptions}
                        disabled={savingId === tx.id}
                        onChange={(val) => handleCategoryChange(tx.id, val)}
                        className="w-36"
                      />
                      {tx.categoryOverridden && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-[var(--violet)]"
                          title="Category changed by user"
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer legend + pagination */}
        <CardFooter className="flex flex-col items-start justify-between gap-3 rounded-b-[2px] sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--violet)]" />
            <Typography variant="caption" color="muted">
              A category the user changed. The change stays after the next load.
            </Typography>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <Typography variant="caption" color="muted" className="tabular-nums">
              {startIdx} to {endIdx} of {total}
            </Typography>
            <div className="inline-flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                icon={ChevronLeft}
                disabled={page <= 1}
                onClick={() => updateParam({ page: String(page - 1) })}
                aria-label="Previous page"
              />
              <Button
                variant="outline"
                size="sm"
                icon={ChevronRight}
                disabled={!data || page >= data.totalPages}
                onClick={() => updateParam({ page: String(page + 1) })}
                aria-label="Next page"
              />
            </div>
          </div>
        </CardFooter>
      </Card>
    </section>
  );
}
