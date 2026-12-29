import { ArrowDownLeft, ArrowUpRight, Scale } from 'lucide-react';
import { SummaryCard } from '../components/SummaryCard';
import type { SummaryMetric } from '../types/finance';

const INITIAL_METRICS: SummaryMetric[] = [
  {
    id: 'total-income',
    label: 'Total Income',
    amount: 0,
    tone: 'income',
    icon: ArrowDownLeft,
  },
  {
    id: 'total-expenses',
    label: 'Total Expenses',
    amount: 0,
    tone: 'expense',
    icon: ArrowUpRight,
  },
  {
    id: 'net-balance',
    label: 'Net Balance',
    amount: 0,
    tone: 'balance',
    icon: Scale,
  },
];

export function OverviewPage() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Overview
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Your financial overview starts here.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INITIAL_METRICS.map((metric) => (
          <SummaryCard key={metric.id} metric={metric} />
        ))}
      </div>
    </section>
  );
}
