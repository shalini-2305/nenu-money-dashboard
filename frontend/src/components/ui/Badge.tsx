import type { ReactNode } from 'react';
import { TONE_STYLES, type Tone } from './tokens';

export type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  tone?: Tone;
  size?: BadgeSize;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[11px] font-medium gap-1.5',
  md: 'px-2.5 py-1 text-xs font-medium gap-1.5',
};

export function Badge({
  tone = 'neutral',
  size = 'sm',
  dot = false,
  children,
  className = '',
}: BadgeProps) {
  const style = TONE_STYLES[tone];

  return (
    <span
      className={`inline-flex items-center rounded-full whitespace-nowrap ${style.badge} ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
