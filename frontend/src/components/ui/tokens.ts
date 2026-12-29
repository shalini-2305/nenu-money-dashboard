export type Tone = 'neutral' | 'brand' | 'income' | 'expense' | 'balance';

export type TypographyVariant =
  | 'page-title'
  | 'section-title'
  | 'card-title'
  | 'kpi'
  | 'body'
  | 'label'
  | 'caption'
  | 'overline';

export type TextColor =
  | 'default'
  | 'secondary'
  | 'muted'
  | 'subtle'
  | 'brand'
  | 'income'
  | 'expense'
  | 'balance'
  | 'inverse';

export const TYPOGRAPHY_STYLES: Record<TypographyVariant, string> = {
  'page-title': 'text-[22px] sm:text-2xl font-semibold tracking-[-0.02em] leading-tight',
  'section-title': 'text-lg font-semibold tracking-[-0.01em] leading-snug',
  'card-title': 'text-[17px] font-semibold tracking-[-0.01em] leading-snug',
  kpi: 'text-[28px] sm:text-[30px] font-bold tracking-[-0.02em] leading-none tabular-nums',
  body: 'text-sm font-normal leading-relaxed',
  label: 'text-[13px] font-medium leading-snug',
  caption: 'text-xs font-medium leading-normal',
  overline: 'text-[11px] font-semibold uppercase tracking-[0.1em] leading-tight',
};

export const TEXT_COLORS: Record<TextColor, string> = {
  default: 'text-[var(--text-primary)]',
  secondary: 'text-[var(--text-secondary)]',
  muted: 'text-[var(--text-muted)]',
  subtle: 'text-[var(--text-disabled)]',
  brand: 'text-[var(--violet)]',
  income: 'text-[var(--success)]',
  expense: 'text-[var(--danger)]',
  balance: 'text-[var(--violet)]',
  inverse: 'text-[var(--text-inverse)]',
};

export interface ToneStyle {
  badge: string;
  iconBg: string;
  accentBar: string;
  dot: string;
  text: string;
  stroke: string;
  areaFill: string;
}

export const TONE_STYLES: Record<Tone, ToneStyle> = {
  neutral: {
    badge: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] ring-1 ring-inset ring-[var(--border)]',
    iconBg: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
    accentBar: 'bg-[var(--border-strong)]',
    dot: 'bg-[var(--text-muted)]',
    text: 'text-[var(--text-secondary)]',
    stroke: '#6b6672',
    areaFill: '#f4f2f7',
  },
  brand: {
    badge: 'bg-[var(--violet-tint)] text-[var(--violet)] ring-1 ring-inset ring-[var(--violet-soft)]',
    iconBg: 'bg-[var(--violet-tint)] text-[var(--violet)]',
    accentBar: 'bg-[var(--violet)]',
    dot: 'bg-[var(--violet)]',
    text: 'text-[var(--violet)]',
    stroke: '#4c1d95',
    areaFill: '#f3effb',
  },
  income: {
    badge: 'bg-[var(--success-tint)] text-[var(--success)] ring-1 ring-inset ring-[#cde2d5]',
    iconBg: 'bg-[var(--success-tint)] text-[var(--success)]',
    accentBar: 'bg-[var(--success)]',
    dot: 'bg-[var(--success)]',
    text: 'text-[var(--success)]',
    stroke: '#3a7356',
    areaFill: '#e7f1eb',
  },
  expense: {
    badge: 'bg-[var(--danger-tint)] text-[var(--danger)] ring-1 ring-inset ring-[#fecaca]',
    iconBg: 'bg-[var(--danger-tint)] text-[var(--danger)]',
    accentBar: 'bg-[var(--danger)]',
    dot: 'bg-[var(--danger)]',
    text: 'text-[var(--danger)]',
    stroke: '#b91c1c',
    areaFill: '#fee2e2',
  },
  balance: {
    badge: 'bg-[var(--violet-tint)] text-[var(--violet)] ring-1 ring-inset ring-[var(--violet-soft)]',
    iconBg: 'bg-[var(--violet-tint)] text-[var(--violet)]',
    accentBar: 'bg-[var(--violet)]',
    dot: 'bg-[var(--violet)]',
    text: 'text-[var(--violet)]',
    stroke: '#4c1d95',
    areaFill: '#f3effb',
  },
};
