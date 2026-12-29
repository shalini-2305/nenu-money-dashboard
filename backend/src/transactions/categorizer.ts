import { CATEGORIES, Category } from './transactions.types';

const CARD_LABEL_MAP: Record<string, Category> = {
  FOOD_AND_DRINK: 'Eating out',
  GROCERY: 'Groceries',
  TRANSPORT: 'Transport',
  FUEL: 'Transport',
  SHOPPING: 'Shopping',
  TRAVEL: 'Travel',
  HEALTH: 'Health',
  ENTERTAINMENT: 'Entertainment',
  EDUCATION: 'Education',
  OTHER: 'Other',
};

const MERCHANT_RULES: Array<{ pattern: RegExp; category: Category }> = [
  // Internal transfers & card bill payments
  {
    pattern: /BILLPAY\s+DR-.*CREDIT\s+CARD|PAYMENT\s+RECEIVED\s*-\s*THANK\s+YOU|TRF\s+(TO|FROM)\s+OWN\s+A\/C/i,
    category: 'Transfer',
  },
  // Income
  {
    pattern: /SALARY|ANNUAL\s+BONUS|INTEREST\s+CREDIT/i,
    category: 'Income',
  },
  // Rent
  {
    pattern: /LANDLORD|RENT\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)/i,
    category: 'Rent',
  },
  // Investments
  {
    pattern: /MUTUAL\s+FUND|SIP|INDEXGROW/i,
    category: 'Investments',
  },
  // Subscriptions
  {
    pattern: /STREAMFLIX|TUNEBOX|CLOUDBOX/i,
    category: 'Subscriptions',
  },
  // Entertainment
  {
    pattern: /CINEPLEX/i,
    category: 'Entertainment',
  },
  // Groceries
  {
    pattern: /FRESH\s*MART|FRESHMART|DAILY\s*BASKET|DAILYBASKET/i,
    category: 'Groceries',
  },
  // Eating out
  {
    pattern: /TEA\s*POINT|TEAPOINT|BREW\s*ROOM|GREEN\s*BOWL|PIZZA\s*CORNER|SPICE\s*GARDEN/i,
    category: 'Eating out',
  },
  // Transport
  {
    pattern: /QUICKCAB|METRO\s+RAIL|FUEL\s+STATION/i,
    category: 'Transport',
  },
  // Travel
  {
    pattern: /SKYWAYS\s+AIR|STAYINN/i,
    category: 'Travel',
  },
  // Shopping
  {
    pattern: /HOMEKART|STYLE\s+STREET|GADGET\s+WORLD|BOOK\s+HOUSE|PETAL\s+FLORIST/i,
    category: 'Shopping',
  },
  // Health
  {
    pattern: /PHARMACY\s*PLUS|PHARMACYPLUS|CARE\s+CLINIC/i,
    category: 'Health',
  },
  // Bills & Fees
  {
    pattern: /FIBERNET|CITY\s+POWER|AQUA\s+WATER|TALKMOBILE|INSURANCE|SMS\s+ALERT|ANNUAL\s+MEMBERSHIP\s+FEE/i,
    category: 'Bills',
  },
  // Education
  {
    pattern: /LEARNHUB/i,
    category: 'Education',
  },
];

export function isValidCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

/**
 * Categorizes a transaction deterministically using merchant/description rules
 * first, then falling back to the card company's label if present.
 */
export function categorizeTransaction(
  description: string,
  sourceLabel: string | null,
  isCreditIncome: boolean,
): Category {
  for (const rule of MERCHANT_RULES) {
    if (rule.pattern.test(description)) {
      return rule.category;
    }
  }

  if (sourceLabel && CARD_LABEL_MAP[sourceLabel]) {
    return CARD_LABEL_MAP[sourceLabel];
  }

  if (isCreditIncome) {
    return 'Income';
  }

  return 'Other';
}
