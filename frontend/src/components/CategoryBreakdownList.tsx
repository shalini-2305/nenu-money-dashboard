import type { CategoryBreakdown } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';

interface CategoryBreakdownListProps {
  data: CategoryBreakdown[];
  onSelectCategory: (category: string) => void;
}

export function CategoryBreakdownList({
  data,
  onSelectCategory,
}: CategoryBreakdownListProps) {
  const maxAmount = Math.max(1, ...data.map((d) => d.amount));

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">
          Expenses by category
        </h3>
        <p className="text-xs text-slate-500">
          Click a category to view its transactions
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-52 items-center justify-center text-sm text-slate-400">
          No expenses for the selected filters.
        </div>
      ) : (
        <div className="space-y-2.5">
          {data.map((item) => {
            const pct = Math.max(4, Math.round((item.amount / maxAmount) * 100));
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className="group flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <span className="w-24 shrink-0 truncate text-xs font-medium text-slate-700 group-hover:text-slate-900">
                  {item.category}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-400 transition-all group-hover:bg-teal-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-20 shrink-0 text-right text-xs font-semibold tabular-nums text-slate-700">
                  {formatINR(item.amount)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
