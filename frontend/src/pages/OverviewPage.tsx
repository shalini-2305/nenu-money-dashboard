import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Landmark,
  RefreshCw,
  Scale,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CategoryBreakdownList } from '../components/CategoryBreakdownList';
import { MonthlyChart } from '../components/MonthlyChart';
import { SummaryCard } from '../components/SummaryCard';
import {
  Alert,
  Button,
  Card,
  Dropdown,
  Typography,
  type DropdownOption,
} from '../components/ui';
import { fetchDashboard, reloadData } from '../services/api';
import type {
  AccountFilter,
  DashboardResponse,
  SummaryMetric,
} from '../types/finance';
import { formatTimestamp } from '../utils/formatCurrency';

const ACCOUNT_OPTIONS: DropdownOption[] = [
  { value: 'all', label: 'All accounts' },
  { value: 'bank', label: 'Bank account' },
  { value: 'card', label: 'Credit card' },
];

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
  const fromOptions: DropdownOption[] = [
    { value: '', label: 'Start' },
    ...months,
  ];
  const toOptions: DropdownOption[] = [
    { value: '', label: 'End' },
    ...months,
  ];

  const periodLabel =
    fromMonth || toMonth
      ? `${fromMonth || months[0]?.value || ''} – ${toMonth || months[months.length - 1]?.value || ''}`
      : `${months.length || 12} months`;

  const monthly = data?.monthly ?? [];
  const sparkByMetric: Record<string, number[]> = {
    'total-income': monthly.map((m) => m.income),
    'total-expenses': monthly.map((m) => m.expenses),
    'net-balance': monthly.map((m) => m.income - m.expenses),
  };

  return (
    <section className="space-y-6">
      {/* Header & Controls */}
      <Card
        variant="default"
        padding="sm"
        className="flex flex-col gap-4 overflow-visible sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <Dropdown
            ariaLabel="Filter by account"
            icon={Landmark}
            value={account}
            options={ACCOUNT_OPTIONS}
            onChange={(val) => setAccount(val as AccountFilter)}
            className="w-full sm:w-auto sm:min-w-[155px]"
          />

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Dropdown
              ariaLabel="From month"
              icon={Calendar}
              prefix="From:"
              value={fromMonth}
              options={fromOptions}
              onChange={setFromMonth}
              className="min-w-[135px] flex-1 sm:flex-initial"
            />
            <Typography variant="caption" color="subtle">
              to
            </Typography>
            <Dropdown
              ariaLabel="To month"
              prefix="To:"
              value={toMonth}
              options={toOptions}
              onChange={setToMonth}
              className="min-w-[120px] flex-1 sm:flex-initial"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <Typography variant="caption" color="muted">
            Last load: {formatTimestamp(data?.lastLoadedAt ?? null)}
          </Typography>
          <Button
            variant="primary"
            size="md"
            icon={RefreshCw}
            loading={reloading}
            onClick={handleReload}
          >
            {reloading ? 'Reloading...' : 'Reload'}
          </Button>
        </div>
      </Card>

      {error && <Alert tone="error">{error}</Alert>}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {metrics.map((metric, idx) => (
          <SummaryCard
            key={metric.id}
            metric={metric}
            subtitle={periodLabel}
            sparkValues={sparkByMetric[metric.id]}
            staggerIndex={idx}
          />
        ))}
      </div>

      {/* Charts */}
      {loading && !data ? (
        <div className="space-y-6">
          <Card variant="default" padding="lg" className="space-y-4">
            <div className="nenu-skeleton-bar h-5 w-48 rounded-[2px]" />
            <div className="nenu-skeleton-bar h-3.5 w-64 rounded-[2px]" />
            <div className="nenu-skeleton-bar h-56 w-full rounded-[2px]" />
          </Card>
          <Card variant="default" padding="lg" className="space-y-4">
            <div className="nenu-skeleton-bar h-5 w-40 rounded-[2px]" />
            <div className="nenu-skeleton-bar h-3.5 w-52 rounded-[2px]" />
            <div className="nenu-skeleton-bar h-56 w-full rounded-[2px]" />
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          <MonthlyChart
            data={monthly}
            onSelectMonth={handleSelectMonth}
            staggerIndex={3}
          />
          <CategoryBreakdownList
            data={data?.byCategory ?? []}
            onSelectCategory={handleSelectCategory}
            staggerIndex={4}
          />
        </div>
      )}
    </section>
  );
}
