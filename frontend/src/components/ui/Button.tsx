import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  loading?: boolean;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--cta)] text-white shadow-[var(--shadow-xs)] hover:bg-[var(--cta-hover)] focus-visible:ring-[var(--focus-ring)]',
  secondary:
    'bg-[var(--violet)] text-white shadow-[var(--shadow-xs)] hover:bg-[#3b1578] focus-visible:ring-[var(--violet)]',
  outline:
    'border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[var(--shadow-xs)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] focus-visible:ring-[var(--focus-ring)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] focus-visible:ring-[var(--focus-ring)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 rounded-xl px-3 text-xs font-medium',
  md: 'h-9 gap-2 rounded-xl px-4 text-sm font-medium',
};

export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex cursor-pointer items-center justify-center whitespace-nowrap transition-all duration-150 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {Icon && (
        <Icon
          className={`${size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} shrink-0 ${
            loading ? 'animate-spin' : ''
          }`}
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
