import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { isValidCategory } from './categorizer';
import { parseBankCsv, parseCreditCardJson } from './parsers';
import { StorageService } from './storage.service';
import {
  AccountType,
  CATEGORIES,
  Category,
  DashboardResponse,
  ReloadResponse,
  TransactionRecord,
  TransactionsQuery,
  TransactionsResponse,
} from './transactions.types';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatMonthLabel(yyyyMm: string): string {
  const [year, monthStr] = yyyyMm.split('-');
  const idx = Number.parseInt(monthStr, 10) - 1;
  return `${MONTH_NAMES[idx] ?? monthStr} ${year}`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

@Injectable()
export class TransactionsService implements OnModuleInit {
  private transactions: TransactionRecord[] = [];
  private lastLoadedAt: string | null = null;

  constructor(@Inject(StorageService) private readonly storage: StorageService) {}

  onModuleInit(): void {
    const stored = this.storage.read();
    this.transactions = stored.transactions;
    this.lastLoadedAt = stored.lastLoadedAt;

    if (this.transactions.length === 0) {
      this.reload();
    }
  }

  private resolveDataPath(filename: string): string {
    const candidates = [
      path.resolve(process.cwd(), 'data', filename),
      path.resolve(process.cwd(), '..', 'data', filename),
    ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
    throw new NotFoundException(`Data file not found: ${filename}`);
  }

  reload(): ReloadResponse {
    const bankCsv = fs.readFileSync(
      this.resolveDataPath('bank-account.csv'),
      'utf8',
    );
    const cardJson = fs.readFileSync(
      this.resolveDataPath('credit-card.json'),
      'utf8',
    );

    const bankResult = parseBankCsv(bankCsv);
    const cardResult = parseCreditCardJson(cardJson);

    // Preserve user category overrides from existing store
    const overrides = new Map<string, Category>();
    for (const existing of this.transactions) {
      if (existing.categoryOverridden) {
        overrides.set(existing.id, existing.category);
      }
    }

    const merged: TransactionRecord[] = [
      ...bankResult.records,
      ...cardResult.records,
    ].map((tx) => {
      const overriddenCategory = overrides.get(tx.id);
      if (!overriddenCategory) return tx;
      return {
        ...tx,
        category: overriddenCategory,
        categoryOverridden: true,
      };
    });

    const now = new Date().toISOString();
    this.transactions = merged;
    this.lastLoadedAt = now;
    this.storage.write({
      lastLoadedAt: now,
      transactions: merged,
    });

    return {
      lastLoadedAt: now,
      totalTransactions: merged.length,
      bankCount: bankResult.records.length,
      cardCount: cardResult.records.length,
      duplicatesSkipped:
        bankResult.duplicatesSkipped + cardResult.duplicatesSkipped,
      nonTransactionRowsSkipped:
        bankResult.nonTransactionRowsSkipped +
        cardResult.nonTransactionRowsSkipped,
    };
  }

  private filterTransactions(
    query: Pick<TransactionsQuery, 'account' | 'from' | 'to' | 'month'>,
  ): TransactionRecord[] {
    return this.transactions.filter((tx) => {
      if (query.account && query.account !== 'all' && tx.account !== query.account) {
        return false;
      }
      if (query.month && tx.month !== query.month) {
        return false;
      }
      if (query.from && tx.month < query.from) {
        return false;
      }
      if (query.to && tx.month > query.to) {
        return false;
      }
      return true;
    });
  }

  getDashboard(query: {
    account?: 'all' | AccountType;
    from?: string;
    to?: string;
  }): DashboardResponse {
    const allMonths = Array.from(
      new Set(this.transactions.map((t) => t.month)),
    ).sort();

    const filtered = this.filterTransactions(query);

    let totalIncome = 0;
    let totalExpenses = 0;

    const monthlyMap = new Map<string, { income: number; expenses: number }>();
    for (const m of allMonths) {
      if (query.from && m < query.from) continue;
      if (query.to && m > query.to) continue;
      monthlyMap.set(m, { income: 0, expenses: 0 });
    }

    const categoryMap = new Map<Category, number>();

    for (const tx of filtered) {
      if (tx.category === 'Transfer' || tx.direction === 'transfer') {
        continue;
      }

      const monthBucket = monthlyMap.get(tx.month) ?? { income: 0, expenses: 0 };

      if (tx.isRefund) {
        // Refunds reduce expenses in the corresponding category & month
        totalExpenses -= tx.amount;
        monthBucket.expenses -= tx.amount;
        categoryMap.set(
          tx.category,
          (categoryMap.get(tx.category) ?? 0) - tx.amount,
        );
      } else if (tx.direction === 'in' || tx.category === 'Income') {
        totalIncome += tx.amount;
        monthBucket.income += tx.amount;
      } else {
        totalExpenses += tx.amount;
        monthBucket.expenses += tx.amount;
        categoryMap.set(
          tx.category,
          (categoryMap.get(tx.category) ?? 0) + tx.amount,
        );
      }

      monthlyMap.set(tx.month, monthBucket);
    }

    const monthly = Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, vals]) => ({
        month,
        label: formatMonthLabel(month),
        income: round2(vals.income),
        expenses: round2(vals.expenses),
      }));

    const byCategory = Array.from(categoryMap.entries())
      .map(([category, amount]) => ({ category, amount: round2(amount) }))
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    return {
      totalIncome: round2(totalIncome),
      totalExpenses: round2(totalExpenses),
      netBalance: round2(totalIncome - totalExpenses),
      monthly,
      byCategory,
      lastLoadedAt: this.lastLoadedAt,
      availableMonths: allMonths.map((m) => ({
        value: m,
        label: formatMonthLabel(m),
      })),
      categories: CATEGORIES,
    };
  }

  getTransactions(query: TransactionsQuery): TransactionsResponse {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 50));
    const search = query.search?.trim().toLowerCase() ?? '';

    const filtered = this.filterTransactions(query)
      .filter((tx) => {
        if (query.category && query.category !== 'All' && tx.category !== query.category) {
          return false;
        }
        if (search && !tx.description.toLowerCase().includes(search)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dateCmp = b.date.localeCompare(a.date);
        return dateCmp !== 0 ? dateCmp : b.id.localeCompare(a.id);
      });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;

    return {
      items: filtered.slice(start, start + pageSize),
      total,
      page: safePage,
      pageSize,
      totalPages,
    };
  }

  updateCategory(id: string, category: string): TransactionRecord {
    if (!isValidCategory(category)) {
      throw new BadRequestException(`Invalid category: ${category}`);
    }

    const index = this.transactions.findIndex((tx) => tx.id === id);
    if (index === -1) {
      throw new NotFoundException(`Transaction not found: ${id}`);
    }

    const current = this.transactions[index];
    const updated: TransactionRecord = {
      ...current,
      category,
      categoryOverridden: true,
    };

    this.transactions[index] = updated;
    this.storage.write({
      lastLoadedAt: this.lastLoadedAt,
      transactions: this.transactions,
    });

    return updated;
  }
}
