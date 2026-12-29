import type { CategoryBreakdown } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';
import { Card, CardHeader, Typography } from './ui';

interface CategoryBreakdownListProps {
  data: CategoryBreakdown[];
  onSelectCategory: (category: string) => void;
}

export function CategoryBreakdownList({
  data,
  onSelectCategory,
}: CategoryBreakdownListProps) {
  const maxAmount = Math.max(1, ...data.map((d) => d.amount));
  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card variant="default" padding="lg" className="h-full">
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
        <div className="space-y-2">
          {data.map((item) => {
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
                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                <span className="w-24 shrink-0 truncate text-xs font-medium text-slate-700 group-hover:text-slate-900">
                  {item.category}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-400 transition-all duration-200 group-hover:bg-teal-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex shrink-0 items-baseline gap-1.5 text-right">
                  <span className="w-20 text-xs font-semibold tabular-nums text-slate-800">
                    {formatINR(item.amount)}
                  </span>
                  <span className="w-8 text-[11px] tabular-nums text-slate-400">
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
