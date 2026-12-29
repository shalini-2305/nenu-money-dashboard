import type { SummaryMetric, SummaryTone } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';

interface SummaryCardProps {
  metric: SummaryMetric;
  subtitle?: string;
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

export function SummaryCard({ metric, subtitle }: SummaryCardProps) {
  const Icon = metric.icon;
  const styles = TONE_STYLES[metric.tone];
  const formatted = formatINR(Math.abs(metric.amount));
  const displayValue = metric.prefixSign
    ? `${metric.amount >= 0 ? '+' : '-'}${formatted}`
    : formatINR(metric.amount);

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="text-sm font-medium text-slate-500">
            {metric.label}
          </span>
          {subtitle && (
            <span className="ml-2 text-xs text-slate-400">{subtitle}</span>
          )}
        </div>
        <span
          className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${styles.badge}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className={`mt-3 text-2xl font-semibold tracking-tight sm:text-3xl ${styles.value}`}>
        {displayValue}
      </p>
    </div>
  );
}
