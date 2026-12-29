import { useEffect, useState } from 'react';
import type { CategoryBreakdown } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';
import { Card, CardHeader, Typography } from './ui';

interface CategoryBreakdownListProps {
  data: CategoryBreakdown[];
  onSelectCategory: (category: string) => void;
  staggerIndex?: number;
}

export function CategoryBreakdownList({
  data,
  onSelectCategory,
  staggerIndex = 4,
}: CategoryBreakdownListProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(false);
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, [data]);

  const maxAmount = Math.max(1, ...data.map((d) => d.amount));
  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card
      variant="default"
      padding="lg"
      staggerIndex={staggerIndex}
      className="h-full"
    >
      <CardHeader
        title="Expenses by category"
        description="Click a category to view its transactions"
        className="mb-4"
      />

      {data.length === 0 ? (
        <div className="flex h-52 items-center justify-center">
          <Typography variant="body" color="subtle">
            No expenses for the selected filters.
          </Typography>
        </div>
      ) : (
        <div className="space-y-1.5">
          {data.map((item, i) => {
            const pct = Math.max(4, Math.round((item.amount / maxAmount) * 100));
            const share =
              totalAmount > 0
                ? Math.round((item.amount / totalAmount) * 100)
                : 0;

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className="group flex w-full cursor-pointer items-center gap-2 rounded-[2px] px-2 py-2 text-left transition-colors hover:bg-[var(--bg-mist-subtle)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:gap-3 sm:px-2.5"
              >
                <span className="w-20 shrink-0 truncate text-xs font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] sm:w-28">
                  {item.category}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      i === 0
                        ? 'bg-[var(--violet)]'
                        : 'bg-[#a78bfa] group-hover:bg-[var(--violet)]'
                    }`}
                    style={{
                      width: mounted ? `${pct}%` : '0%',
                      transitionTimingFunction: 'var(--e-emphasized)',
                      transitionDelay: `${i * 35}ms`,
                    }}
                  />
                </div>
                <div className="flex shrink-0 items-baseline gap-1.5 text-right">
                  <span className="w-16 text-xs font-semibold tabular-nums text-[var(--text-primary)] sm:w-20">
                    {formatINR(item.amount)}
                  </span>
                  <span className="w-7 text-[11px] tabular-nums text-[var(--text-muted)] sm:w-8">
                    {share}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}
