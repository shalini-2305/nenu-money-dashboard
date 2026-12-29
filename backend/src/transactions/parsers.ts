import { categorizeTransaction } from './categorizer';
import { TransactionDirection, TransactionRecord } from './transactions.types';

export interface ParseSummary {
  records: TransactionRecord[];
  duplicatesSkipped: number;
  nonTransactionRowsSkipped: number;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseAmount(raw: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/,/g, '').trim();
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : 0;
}

function parseDdMmYyyyToIso(raw: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  return `${yyyy}-${mm}-${dd}`;
}

export function parseBankCsv(content: string): ParseSummary {
  const lines = content.split(/\r?\n/);
  const records: TransactionRecord[] = [];
  const seenIds = new Set<string>();
  let duplicatesSkipped = 0;
  let nonTransactionRowsSkipped = 0;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) {
      continue;
    }

    const cols = parseCsvLine(line);
    if (cols.length !== 7) {
      nonTransactionRowsSkipped++;
      continue;
    }

    const isoDate = parseDdMmYyyyToIso(cols[0]);
    if (!isoDate) {
      // Skips summary lines such as `,,TOTAL,,...`
      nonTransactionRowsSkipped++;
      continue;
    }

    const description = cols[2];
    const refNo = cols[3];
    const debit = parseAmount(cols[4]);
    const credit = parseAmount(cols[5]);

    const id = `bank:${refNo}`;
    if (seenIds.has(id)) {
      duplicatesSkipped++;
      continue;
    }
    seenIds.add(id);

    const isCredit = credit > 0 && debit === 0;
    const amount = isCredit ? credit : debit;
    const isRefund = isCredit && /^REV-UPI\//i.test(description);
    const provisionalCategory = categorizeTransaction(
      description,
      null,
      isCredit && !isRefund,
    );

    let direction: TransactionDirection = isCredit ? 'in' : 'out';
    if (provisionalCategory === 'Transfer') {
      direction = 'transfer';
    }

    records.push({
      id,
      account: 'bank',
      date: isoDate,
      month: isoDate.slice(0, 7),
      description,
      direction,
      amount,
      isRefund,
      sourceLabel: null,
      category: provisionalCategory,
      categoryOverridden: false,
    });
  }

  return { records, duplicatesSkipped, nonTransactionRowsSkipped };
}

interface RawCreditCardFile {
  transactions: Array<{
    id: string;
    posted_at: string;
    merchant: string;
    amount_minor: number;
    type: 'charge' | 'refund' | 'payment' | 'fee';
    label: string | null;
  }>;
}

export function parseCreditCardJson(content: string): ParseSummary {
  const parsed = JSON.parse(content) as RawCreditCardFile;
  const records: TransactionRecord[] = [];
  const seenIds = new Set<string>();
  let duplicatesSkipped = 0;

  for (const item of parsed.transactions ?? []) {
    const id = `card:${item.id}`;
    if (seenIds.has(id)) {
      duplicatesSkipped++;
      continue;
    }
    seenIds.add(id);

    const isoDate = item.posted_at.slice(0, 10);
    const amount = Math.round((Math.abs(item.amount_minor) / 100) * 100) / 100;
    const isRefund = item.type === 'refund';
    const isPayment = item.type === 'payment';

    const category = categorizeTransaction(item.merchant, item.label, false);
    let direction: TransactionDirection = 'out';
    if (isPayment || category === 'Transfer') {
      direction = 'transfer';
    } else if (isRefund) {
      direction = 'in';
    }

    records.push({
      id,
      account: 'card',
      date: isoDate,
      month: isoDate.slice(0, 7),
      description: item.merchant,
      direction,
      amount,
      isRefund,
      sourceLabel: item.label,
      category,
      categoryOverridden: false,
    });
  }

  return { records, duplicatesSkipped, nonTransactionRowsSkipped: 0 };
}
