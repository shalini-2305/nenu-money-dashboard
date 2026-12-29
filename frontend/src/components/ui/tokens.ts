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
  'page-title': 'text-xl font-semibold tracking-tight leading-tight',
  'section-title': 'text-base font-semibold tracking-tight leading-snug',
  'card-title': 'text-[15px] font-semibold tracking-tight leading-snug',
  kpi: 'text-2xl sm:text-[28px] font-bold tracking-tight leading-none tabular-nums',
  body: 'text-sm font-normal leading-relaxed',
  label: 'text-[13px] font-medium leading-snug',
  caption: 'text-xs font-normal leading-normal',
  overline: 'text-[11px] font-semibold uppercase tracking-wider leading-none',
};

export const TEXT_COLORS: Record<TextColor, string> = {
  default: 'text-slate-900',
  secondary: 'text-slate-700',
  muted: 'text-slate-500',
  subtle: 'text-slate-400',
  brand: 'text-teal-700',
  income: 'text-emerald-700',
  expense: 'text-rose-700',
  balance: 'text-indigo-700',
  inverse: 'text-white',
};

export interface ToneStyle {
  badge: string;
  iconBg: string;
  accentBar: string;
  dot: string;
  text: string;
}

export const TONE_STYLES: Record<Tone, ToneStyle> = {
  neutral: {
    badge: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200/80',
    iconBg: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200/70',
    accentBar: 'bg-slate-400',
    dot: 'bg-slate-500',
    text: 'text-slate-700',
  },
  brand: {
    badge: 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/80',
    iconBg: 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70',
    accentBar: 'bg-teal-600',
    dot: 'bg-teal-600',
    text: 'text-teal-700',
  },
  income: {
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80',
    iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200/80',
    accentBar: 'bg-emerald-500',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700',
  },
  expense: {
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80',
    iconBg: 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200/80',
    accentBar: 'bg-rose-500',
    dot: 'bg-rose-500',
    text: 'text-rose-700',
  },
  balance: {
    badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80',
    iconBg: 'bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-200/80',
    accentBar: 'bg-indigo-500',
    dot: 'bg-indigo-500',
    text: 'text-indigo-700',
  },
};
