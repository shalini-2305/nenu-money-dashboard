import { useCallback, useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, RefreshCw, Scale } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CategoryBreakdownList } from '../components/CategoryBreakdownList';
import { MonthlyChart } from '../components/MonthlyChart';
import { SummaryCard } from '../components/SummaryCard';
import { fetchDashboard, reloadData } from '../services/api';
import type {
  AccountFilter,
  DashboardResponse,
  SummaryMetric,
} from '../types/finance';
import { formatTimestamp } from '../utils/formatCurrency';

export function OverviewPage() {
  const navigate = useNavigate();
  const [account, setAccount] = useState<AccountFilter>('all');
  const [fromMonth, setFromMonth] = useState<string>('');
  const [toMonth, setToMonth] = useState<string>('');
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [reloading, setReloading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDashboard({
        account,
        from: fromMonth || undefined,
        to: toMonth || undefined,
      });
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load dashboard data',
      );
    } finally {
      setLoading(false);
    }
  }, [account, fromMonth, toMonth]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleReload = async () => {
    setReloading(true);
    setError(null);
    try {
      await reloadData();
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reload files');
    } finally {
      setReloading(false);
    }
  };

  const handleSelectMonth = (month: string) => {
    const qs = new URLSearchParams();
    qs.set('month', month);
    if (account !== 'all') qs.set('account', account);
    navigate(`/transactions?${qs.toString()}`);
  };

  const handleSelectCategory = (category: string) => {
    const qs = new URLSearchParams();
    qs.set('category', category);
    if (account !== 'all') qs.set('account', account);
    if (fromMonth) qs.set('from', fromMonth);
    if (toMonth) qs.set('to', toMonth);
    navigate(`/transactions?${qs.toString()}`);
  };

  const metrics: SummaryMetric[] = [
    {
      id: 'total-income',
      label: 'Total Income',
      amount: data?.totalIncome ?? 0,
      tone: 'income',
      icon: ArrowDownLeft,
    },
    {
      id: 'total-expenses',
      label: 'Total Expenses',
      amount: data?.totalExpenses ?? 0,
      tone: 'expense',
      icon: ArrowUpRight,
    },
    {
      id: 'net-balance',
      label: 'Net Balance',
      amount: data?.netBalance ?? 0,
      tone: 'balance',
      icon: Scale,
      prefixSign: true,
    },
  ];

  const months = data?.availableMonths ?? [];
  const periodLabel =
    fromMonth || toMonth
      ? `${fromMonth || months[0]?.value || ''} to ${toMonth || months[months.length - 1]?.value || ''}`
      : `${months.length || 12} months`;

  return (
    <section className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by account"
            value={account}
            onChange={(e) => setAccount(e.target.value as AccountFilter)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-slate-400 focus:outline-none"
          >
            <option value="all">All accounts</option>
            <option value="bank">Bank account</option>
            <option value="card">Credit card</option>
          </select>

          <div className="flex items-center gap-1.5">
            <select
              aria-label="From month"
              value={fromMonth}
              onChange={(e) => setFromMonth(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-400 focus:outline-none"
            >
              <option value="">From: Start</option>
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <span className="text-xs text-slate-400">to</span>
            <select
              aria-label="To month"
              value={toMonth}
              onChange={(e) => setToMonth(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-400 focus:outline-none"
            >
              <option value="">To: End</option>
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs text-slate-500">
            Last load: {formatTimestamp(data?.lastLoadedAt ?? null)}
          </span>
          <button
            type="button"
            onClick={handleReload}
            disabled={reloading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${reloading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {reloading ? 'Reloading...' : 'Reload'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => (
          <SummaryCard key={metric.id} metric={metric} subtitle={periodLabel} />
        ))}
      </div>

      {/* Charts */}
      {loading && !data ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading dashboard...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <MonthlyChart
              data={data?.monthly ?? []}
              onSelectMonth={handleSelectMonth}
            />
          </div>
          <div className="lg:col-span-1">
            <CategoryBreakdownList
              data={data?.byCategory ?? []}
              onSelectCategory={handleSelectCategory}
            />
          </div>
        </div>
      )}
    </section>
  );
}
