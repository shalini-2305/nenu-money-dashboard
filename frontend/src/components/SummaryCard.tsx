import type { SummaryMetric, SummaryTone } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';

interface SummaryCardProps {
  metric: SummaryMetric;
}

const TONE_STYLES: Record<SummaryTone, { badge: string; value: string }> = {
  income: {
    badge: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70',
    value: 'text-slate-900',
  },
  expense: {
    badge: 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/70',
    value: 'text-slate-900',
  },
  balance: {
    badge: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70',
    value: 'text-slate-900',
  },
};

export function SummaryCard({ metric }: SummaryCardProps) {
  const Icon = metric.icon;
  const styles = TONE_STYLES[metric.tone];

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-slate-500">{metric.label}</span>
        <span
          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${styles.badge}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className={`mt-4 text-3xl font-semibold tracking-tight ${styles.value}`}>
        {formatINR(metric.amount)}
      </p>
    </div>
  );
}
