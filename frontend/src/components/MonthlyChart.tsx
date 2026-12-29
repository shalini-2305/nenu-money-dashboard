import type { MonthlyPoint } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';

interface MonthlyChartProps {
  data: MonthlyPoint[];
  onSelectMonth: (month: string) => void;
}

export function MonthlyChart({ data, onSelectMonth }: MonthlyChartProps) {
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.income, d.expenses]),
  );

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Income and expenses by month
          </h3>
          <p className="text-xs text-slate-500">
            Click any month to inspect its transactions
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-teal-700" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" />
            Expenses
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex h-60 items-center justify-center text-sm text-slate-400">
          No monthly data for the selected filters.
        </div>
      ) : (
        <div className="mt-6 flex h-64 items-end gap-1.5 overflow-x-auto pb-1 sm:gap-2.5">
          {data.map((point) => {
            const incomePct = Math.max(
              point.income > 0 ? 4 : 0,
              Math.round((point.income / maxVal) * 100),
            );
            const expensePct = Math.max(
              point.expenses > 0 ? 4 : 0,
              Math.round((point.expenses / maxVal) * 100),
            );
            const shortMonth = point.label.split(' ')[0];

            return (
              <button
                key={point.month}
                type="button"
                onClick={() => onSelectMonth(point.month)}
                title={`${point.label}\nIncome: ${formatINR(point.income)}\nExpenses: ${formatINR(point.expenses)}`}
                className="group flex min-w-[2.25rem] flex-1 flex-col items-center rounded-lg px-1 py-2 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <div className="flex h-44 w-full items-end justify-center gap-1">
                  <div
                    className="w-2.5 rounded-t-sm bg-teal-700 transition-all group-hover:bg-teal-600 sm:w-3"
                    style={{ height: `${incomePct}%` }}
                  />
                  <div
                    className="w-2.5 rounded-t-sm bg-slate-300 transition-all group-hover:bg-slate-400 sm:w-3"
                    style={{ height: `${expensePct}%` }}
                  />
                </div>
                <span className="mt-2 text-[11px] font-medium text-slate-500 group-hover:text-slate-900">
                  {shortMonth}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
