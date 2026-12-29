import type { MonthlyPoint } from '../types/finance';
import { formatINR } from '../utils/formatCurrency';
import { Card, CardHeader, Typography } from './ui';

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
    <Card variant="default" padding="lg" className="h-full">
      <CardHeader
        title="Income and expenses by month"
        description="Click any month to inspect its transactions"
        action={
          <div className="flex items-center gap-4 rounded-lg bg-slate-50 px-3 py-1.5 ring-1 ring-slate-200/70">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
              <span className="h-2.5 w-2.5 rounded-xs bg-teal-700" />
              Income
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" />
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
            <div className="border-b border-dashed border-slate-100" />
            <div className="border-b border-dashed border-slate-100" />
            <div className="border-b border-dashed border-slate-100" />
            <div className="border-b border-slate-200/80" />
          </div>

          <div className="relative flex h-64 items-end gap-1.5 overflow-x-auto pb-1 sm:gap-2.5">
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
                  className="group flex min-w-[2.25rem] flex-1 cursor-pointer flex-col items-center rounded-xl px-1 py-2 transition-colors hover:bg-slate-50/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                  <div className="flex h-44 w-full items-end justify-center gap-1">
                    <div
                      className="w-2.5 rounded-t-md bg-teal-700 transition-all duration-200 group-hover:bg-teal-600 sm:w-3"
                      style={{ height: `${incomePct}%` }}
                    />
                    <div
                      className="w-2.5 rounded-t-md bg-slate-300 transition-all duration-200 group-hover:bg-slate-400 sm:w-3"
                      style={{ height: `${expensePct}%` }}
                    />
                  </div>
                  <span className="mt-2.5 text-[11px] font-medium text-slate-500 transition-colors group-hover:text-slate-900">
                    {shortMonth}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
