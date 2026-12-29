import type { LucideIcon } from 'lucide-react';

export type SummaryTone = 'income' | 'expense' | 'balance';

export interface SummaryMetric {
  id: string;
  label: string;
  amount: number;
  tone: SummaryTone;
  icon: LucideIcon;
}
