import type { ElementType, ReactNode } from 'react';
import {
  TEXT_COLORS,
  TYPOGRAPHY_STYLES,
  type TextColor,
  type TypographyVariant,
} from './tokens';

interface TypographyProps {
  as?: ElementType;
  variant?: TypographyVariant;
  color?: TextColor;
  className?: string;
  children: ReactNode;
}

const DEFAULT_TAG: Record<TypographyVariant, ElementType> = {
  'page-title': 'h1',
  'section-title': 'h2',
  'card-title': 'h3',
  kpi: 'p',
  body: 'p',
  label: 'span',
  caption: 'span',
  overline: 'span',
};

export function Typography({
  as,
  variant = 'body',
  color = 'default',
  className = '',
  children,
}: TypographyProps) {
  const Component = as ?? DEFAULT_TAG[variant];

  return (
    <Component
      className={`${TYPOGRAPHY_STYLES[variant]} ${TEXT_COLORS[color]} ${className}`.trim()}
    >
      {children}
    </Component>
  );
}
