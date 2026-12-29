import type { SummaryMetric, SummaryTone } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';
import {
  Badge,
  Card,
  Sparkline,
  TONE_STYLES,
  Typography,
  useCountUp,
  type TextColor,
} from './ui';

interface SummaryCardProps {
  metric: SummaryMetric;
  subtitle?: string;
  sparkValues?: number[];
  staggerIndex?: number;
}

const HELPER_TEXT: Record<SummaryTone, string> = {
  income: 'Total inflows for period',
  expense: 'Total outflows for period',
  balance: 'Net cash flow',
};

export function SummaryCard({
  metric,
  subtitle,
  sparkValues = [],
  staggerIndex = 0,
}: SummaryCardProps) {
  const Icon = metric.icon;
  const toneStyle = TONE_STYLES[metric.tone];
  const animatedAmount = useCountUp(metric.amount);
  const roundedAmount = Math.round(animatedAmount);
  const formatted = formatINR(Math.abs(roundedAmount));
  const displayValue = metric.prefixSign
    ? `${roundedAmount >= 0 ? '+' : '-'}${formatted}`
    : formatINR(roundedAmount);

  let valueColor: TextColor = 'default';
  if (metric.tone === 'balance' && metric.amount < 0) {
    valueColor = 'expense';
  }

  return (
    <Card
      variant="default"
      padding="md"
      interactive
      staggerIndex={staggerIndex}
      className="flex flex-col justify-between"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Typography
              variant="overline"
              color="muted"
              className="tracking-[0.08em]"
            >
              {metric.label}
            </Typography>
            {subtitle && (
              <span className="inline-flex items-center rounded-[2px] border border-[var(--border)] bg-[var(--bg-mist-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {subtitle}
              </span>
            )}
          </div>
          <Typography
            variant="kpi"
            color={valueColor}
            className="whitespace-nowrap pt-1 text-xl sm:text-2xl xl:text-[28px]"
          >
            {displayValue}
          </Typography>
        </div>

        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[var(--border)] bg-[var(--bg-mist-subtle)] text-[var(--violet)]">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      {sparkValues.length > 0 && (
        <div className="mt-3">
          <Sparkline
            values={sparkValues}
            tone={metric.tone === 'expense' ? 'neutral' : 'brand'}
          />
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              metric.tone === 'expense'
                ? 'bg-[var(--text-muted)]'
                : 'bg-[var(--violet)]'
            }`}
            aria-hidden="true"
          />
          <Typography variant="caption" color="muted" className="truncate">
            {HELPER_TEXT[metric.tone]}
          </Typography>
        </div>

        {metric.tone === 'balance' ? (
          <Badge tone={metric.amount >= 0 ? 'income' : 'expense'} size="sm" dot>
            {metric.amount >= 0 ? 'Surplus' : 'Deficit'}
          </Badge>
        ) : (
          <span
            className={`text-[11px] font-semibold uppercase tracking-wider ${toneStyle.text}`}
          >
            {metric.tone === 'income' ? 'Inflow' : 'Outflow'}
          </span>
        )}
      </div>
    </Card>
  );
}
