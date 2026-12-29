# Design Document — Money Dashboard

## 1. System Diagram & Overview

```text
+-----------------------------------+
|  data/ (Read-Only Source Files)   |
|  - bank-account.csv               |
|  - credit-card.json               |
+-----------------+-----------------+
                  |
                  v
+-----------------------------------+
|  Backend: NestJS (port 3001)      |
|  - parsers.ts: normalizes CSV/JSON|
|  - categorizer.ts: rule-based tags|
|  - storage.service.ts -> db.json  |
|  - transactions.service.ts:       |
|    idempotent reload, filtering,  |
|    aggregation, category override |
+-----------------+-----------------+
                  |  REST API (/api/*)
                  v
+-----------------------------------+
|  Frontend: React + Vite (5173)    |
|  - OverviewPage: KPIs, charts,    |
|    account & period filters       |
|  - TransactionsPage: search,      |
|    filters, pagination, inline    |
|    category override              |
|  - ui/: reusable Nenu DS 3.0 kit  |
+-----------------------------------+
```

- **Data (`data/`)**: Untouched source exports (`bank-account.csv` and `credit-card.json`).
- **Backend (`backend/`)**: NestJS API that parses both files on startup/reload, deduplicates records, categorizes transactions, persists state to `backend/storage/db.json`, and serves aggregated dashboard metrics and paginated transactions.
- **Frontend (`frontend/`)**: React + TypeScript + Tailwind CSS SPA styled with Nenu Design System 3.0 tokens, reusable UI primitives (`Card`, `Dropdown`, `Button`, `Badge`, `Typography`, `Sparkline`), and motion animations.

---

## 2. What I Found in the Data That Changed How I Built the App

- **Different schemas and sort orders**: `bank-account.csv` is oldest-first with `DD/MM/YYYY` dates, `Debit`/`Credit` string amounts (with commas), and no categories. `credit-card.json` is newest-first with ISO `posted_at` timestamps, `amount_minor` (paise), `type`, and optional card `label`s.
  - *Impact*: Normalized both into a single `TransactionRecord` model (`YYYY-MM-DD` date, decimal INR amount, `direction: 'in' | 'out' | 'transfer'`, and stable ID `bank:<Ref No>` / `card:<id>`).
- **Dirty / non-transaction rows & duplicates**: The CSV contains summary/total rows without valid dates and duplicate `Ref No` entries.
  - *Impact*: Added validation in `parsers.ts` to skip malformed/summary rows and deduplicate by stable ID while tracking skipped counts.
- **Transfers and refunds**: Credit card bill payments in the bank statement and refunds on the credit card would double-count or distort expenses if treated naively.
  - *Impact*: Classified bill payments/transfers separately (`direction: 'transfer'`) so they appear in the ledger without inflating total expenses, and handled card refunds (`isRefund`) accurately.

---

## 3. The Five Decisions That Mattered Most

1. **File-backed JSON storage (`backend/storage/db.json`)**
   - *Chose*: Persisting normalized transactions and `lastLoadedAt` to a local JSON file.
   - *Rejected*: PostgreSQL or external hosted DB.
   - *Why*: Satisfies the "one command from a clean clone, no external service or key" requirement with zero setup friction while keeping category overrides persistent across restarts.
2. **Idempotent reload with `categoryOverridden` preservation**
   - *Chose*: Keying each transaction by a deterministic ID and merging user-overridden categories on reload.
   - *Rejected*: Wiping and re-importing from scratch on every reload.
   - *Why*: Guarantees reloading a second time never changes numbers or erases user category corrections.
3. **NestJS backend + React/Vite frontend**
   - *Chose*: Separate `backend/` (NestJS) and `frontend/` (React + TypeScript + Vite) orchestrated via `concurrently` at the root.
   - *Rejected*: Next.js monolith or client-side CSV/JSON parsing.
   - *Why*: Cleanly enforces the boundary that the frontend never reads the raw files and keeps API/parsing logic modular and testable.
4. **Centralized Nenu DS 3.0 UI component library (`frontend/src/components/ui/`)**
   - *Chose*: Reusable `Card`, `Dropdown`, `Button`, `Badge`, `Typography`, `Sparkline`, and `tokens.ts` following `Nenu_UI assignment.html`.
   - *Rejected*: Inline ad-hoc Tailwind classes and native OS `<select>` elements.
   - *Why*: Ensures consistent typography, colors, spacing, accessibility, and motion across Overview and Transactions pages.
5. **Assumptions where the brief was silent**
   - *Currency*: Formatted amounts in INR (`₹`) with Indian numbering (`en-IN`).
   - *Categories*: Defined a fixed, clear category list (e.g., Income, Rent, Groceries, Eating out, Shopping, Travel, Bills, Transport, Subscriptions, Other) with rule-based keyword matching plus card label mapping.
   - *Net Balance*: Calculated as `totalIncome - totalExpenses` excluding internal transfers.

---

## 4. What Is Weak Today & What I Would Change First at Scale

- **Weaknesses today**:
  - Single-file `db.json` storage loads all records into memory and is not safe for concurrent multi-user writes.
  - Rule-based categorization relies on keyword heuristics rather than merchant embeddings/ML.
  - No authentication, automated end-to-end test suite, or incremental file-upload UI.
- **First changes for many users**:
  1. Replace `db.json` with PostgreSQL (indexed by `user_id`, `date`, `account`, `category`) so filtering, aggregation, and pagination happen in SQL.
  2. Add user authentication and per-user data isolation.
  3. Move file ingestion and categorization to an async job queue with user-specific learned merchant rules.
