import { Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MonthlyPoint } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';
import { Card, CardHeader, Typography } from './ui';

interface MonthlyChartProps {
  data: MonthlyPoint[];
  onSelectMonth: (month: string) => void;
  staggerIndex?: number;
}

export function MonthlyChart({
  data,
  onSelectMonth,
  staggerIndex = 3,
}: MonthlyChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(false);
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, [data]);

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.income, d.expenses]),
  );

  const peakExpense = data.reduce<MonthlyPoint | null>(
    (best, cur) => (!best || cur.expenses > best.expenses ? cur : best),
    null,
  );

  return (
    <Card
      variant="default"
      padding="lg"
      staggerIndex={staggerIndex}
      className="flex h-full flex-col justify-between"
    >
      <div>
        <CardHeader
          title="Income and expenses by month"
          description="Click any month to inspect its transactions"
          action={
            <div className="flex items-center gap-4 rounded-[2px] bg-[var(--bg-mist-subtle)] px-3 py-1.5 ring-1 ring-[var(--border)]">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                <span className="h-2.5 w-2.5 rounded-[1px] bg-[var(--violet)]" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-[1px] bg-[#d2cdd8]" />
                Expenses
              </span>
            </div>
          }
        />

        {data.length === 0 ? (
          <div className="flex h-64 items-center justify-center">
            <Typography variant="body" color="subtle">
              No monthly data for the selected filters.
            </Typography>
          </div>
        ) : (
          <div className="relative mt-6">
            {/* Subtle horizontal reference lines */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 bottom-8 flex flex-col justify-between"
              aria-hidden="true"
            >
              <div className="border-b border-dashed border-[var(--border)]/60" />
              <div className="border-b border-dashed border-[var(--border)]/60" />
              <div className="border-b border-dashed border-[var(--border)]/60" />
              <div className="border-b border-[var(--border)]" />
            </div>

            <div className="relative flex h-64 items-end gap-1.5 overflow-x-auto pb-1 sm:gap-2.5">
              {data.map((point, i) => {
                const incomePct = Math.max(
                  point.income > 0 ? 4 : 0,
                  Math.round((point.income / maxVal) * 100),
                );
                const expensePct = Math.max(
                  point.expenses > 0 ? 4 : 0,
                  Math.round((point.expenses / maxVal) * 100),
                );
                const shortMonth = point.label.split(' ')[0];
                const isPeakExpense =
                  peakExpense?.month === point.month && point.expenses > 0;

                return (
                  <button
                    key={point.month}
                    type="button"
                    onClick={() => onSelectMonth(point.month)}
                    title={`${point.label}\nIncome: ${formatINR(point.income)}\nExpenses: ${formatINR(point.expenses)}`}
                    className="group relative flex min-w-[2.25rem] flex-1 cursor-pointer flex-col items-center rounded-xl px-1 py-2 transition-colors hover:bg-[var(--bg-mist-subtle)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    <div className="flex h-44 w-full items-end justify-center gap-1">
                      <div
                        className="w-2.5 rounded-t-md bg-[var(--violet)] transition-all duration-500 group-hover:bg-[#3b1578] sm:w-3"
                        style={{
                          height: mounted ? `${incomePct}%` : '0%',
                          transitionTimingFunction: 'var(--e-emphasized)',
                          transitionDelay: `${i * 25}ms`,
                        }}
                      />
                      <div
                        className={`w-2.5 rounded-t-md transition-all duration-500 sm:w-3 ${
                          isPeakExpense
                            ? 'bg-[#a78bfa] group-hover:bg-[#8b5cf6]'
                            : 'bg-[#d2cdd8] group-hover:bg-[#a69fad]'
                        }`}
                        style={{
                          height: mounted ? `${expensePct}%` : '0%',
                          transitionTimingFunction: 'var(--e-emphasized)',
                          transitionDelay: `${i * 25 + 40}ms`,
                        }}
                      />
                    </div>
                    <span className="mt-2.5 text-[11px] font-medium text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-primary)]">
                      {shortMonth}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {peakExpense && peakExpense.expenses > 0 && (
        <div className="mt-5 flex items-center gap-3 rounded-[2px] border border-[var(--border)] bg-[var(--bg-mist-subtle)] px-4 py-3 text-[13px] text-[var(--text-secondary)]">
          <Sparkles
            className="h-4 w-4 shrink-0 text-[var(--violet)]"
            aria-hidden="true"
          />
          <span>
            <strong className="font-semibold text-[var(--text-primary)]">
              {peakExpense.label}
            </strong>{' '}
            was your highest expense month at{' '}
            <strong className="font-semibold tabular-nums text-[var(--text-primary)]">
              {formatINR(peakExpense.expenses)}
            </strong>
            .
          </span>
        </div>
      )}
    </Card>
  );
}
