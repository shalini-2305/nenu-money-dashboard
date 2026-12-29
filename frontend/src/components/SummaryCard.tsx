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
  if (metric.tone === 'balance') {
    valueColor = metric.amount >= 0 ? 'income' : 'expense';
  }

  return (
    <Card
      variant="default"
      padding="md"
      accentTone={metric.tone}
      interactive
      staggerIndex={staggerIndex}
      className="flex flex-col justify-between"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Typography variant="label" color="secondary">
              {metric.label}
            </Typography>
            {subtitle && (
              <Badge tone="neutral" size="sm">
                {subtitle}
              </Badge>
            )}
          </div>
          <Typography variant="kpi" color={valueColor} className="pt-1">
            {displayValue}
          </Typography>
        </div>

        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneStyle.iconBg}`}
        >
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
      </div>

      {sparkValues.length > 0 && (
        <div className="mt-3">
          <Sparkline values={sparkValues} tone={metric.tone} />
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
        <div className="flex items-center gap-2">
          <span
            className={`h-1.5 w-1.5 rounded-full ${toneStyle.dot}`}
            aria-hidden="true"
          />
          <Typography variant="caption" color="muted">
            {HELPER_TEXT[metric.tone]}
          </Typography>
        </div>

        {metric.tone === 'balance' && (
          <Badge tone={metric.amount >= 0 ? 'income' : 'expense'} size="sm" dot>
            {metric.amount >= 0 ? 'Surplus' : 'Deficit'}
          </Badge>
        )}
      </div>
    </Card>
  );
}
