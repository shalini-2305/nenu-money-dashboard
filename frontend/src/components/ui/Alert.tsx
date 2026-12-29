import type { ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface AlertProps {
  tone?: 'error' | 'info';
  children: ReactNode;
  className?: string;
}

export function Alert({
  tone = 'error',
  children,
  className = '',
}: AlertProps) {
  const styles =
    tone === 'error'
      ? 'border-rose-200 bg-rose-50/90 text-rose-800'
      : 'border-slate-200 bg-slate-50 text-slate-700';

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${styles} ${className}`.trim()}
    >
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
