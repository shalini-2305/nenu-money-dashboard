import type { CSSProperties, ReactNode } from 'react';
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
  staggerIndex?: number;
  className?: string;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default:
    'bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--shadow-sm)]',
  elevated:
    'bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--shadow-md)]',
  subtle:
    'bg-[var(--bg-mist-subtle)] border border-[var(--border)]',
  outlined:
    'bg-[var(--bg-card)] border border-[var(--border-strong)]',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6',
};

export function Card({
  children,
  variant = 'default',
  padding = 'md',
  accentTone,
  interactive = false,
  staggerIndex,
  className = '',
}: CardProps) {
  const style =
    staggerIndex !== undefined
      ? ({ '--stagger': staggerIndex } as CSSProperties)
      : undefined;

  return (
    <div
      style={style}
      className={`relative overflow-hidden rounded-[24px] transition-all duration-200 ${
        VARIANT_CLASSES[variant]
      } ${PADDING_CLASSES[padding]} ${
        staggerIndex !== undefined ? 'nenu-reveal' : ''
      } ${
        interactive
          ? 'hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]'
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
          <Typography variant="caption" color="muted" className="mt-1 block">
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
      className={`border-t border-[var(--border)] bg-[var(--bg-mist-subtle)] px-5 py-3.5 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
