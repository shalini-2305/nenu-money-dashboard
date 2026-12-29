import type { ReactNode } from 'react';
import { TONE_STYLES, type Tone } from './tokens';
import { Typography } from './Typography';

export type CardVariant = 'default' | 'elevated' | 'subtle' | 'outlined';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

interface CardProps {
  children: ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  accentTone?: Tone;
  interactive?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default:
    'bg-white border border-slate-200/90 shadow-[var(--shadow-card)]',
  elevated:
    'bg-white border border-slate-200/80 shadow-[var(--shadow-card-hover)]',
  subtle: 'bg-slate-50/80 border border-slate-200/70',
  outlined: 'bg-white border border-slate-200',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export function Card({
  children,
  variant = 'default',
  padding = 'md',
  accentTone,
  interactive = false,
  className = '',
}: CardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl transition-all duration-200 ${
        VARIANT_CLASSES[variant]
      } ${PADDING_CLASSES[padding]} ${
        interactive
          ? 'hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-[var(--shadow-card-hover)]'
          : ''
      } ${className}`.trim()}
    >
      {accentTone && (
        <span
          className={`absolute inset-x-0 top-0 h-[3px] ${TONE_STYLES[accentTone].accentBar}`}
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function CardHeader({
  title,
  description,
  action,
  className = '',
}: CardHeaderProps) {
  return (
    <div
      className={`flex flex-wrap items-start justify-between gap-3 ${className}`.trim()}
    >
      <div className="min-w-0">
        <Typography variant="card-title" color="default">
          {title}
        </Typography>
        {description && (
          <Typography variant="caption" color="muted" className="mt-0.5 block">
            {description}
          </Typography>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return (
    <div
      className={`border-t border-slate-100 bg-slate-50/70 px-5 py-3 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
