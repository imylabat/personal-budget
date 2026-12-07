# Stage 3 — System Design and UI Design

**Project:** Personal Budget | **Course:** ITIS 5010 | **Instructor:** Prof. Fabio Nolasco
Companion files: `architecture.md` (technical decisions), `security.md` (security), `CLAUDE.md` (AI context).

## 1. Architecture Overview

A client-only web application. There is no server, database, or account system
in the MVP — deliberately, per the planning constraints (free only, ~2 hours,
no unnecessary complexity).

```
Browser
  |
  +-- Pages (Next.js App Router)
  |     /            Dashboard
  |     /transactions  Transactions list + form + filters
  |     /budgets       Category budgets + progress
  |     /bills         Bill Payment Pipeline (kanban)
  |
  +-- Components
  |     SummaryCards, CategoryChart, TransactionForm, TransactionList,
  |     BudgetProgress, KanbanBoard, BillCard, BillForm
  |
  +-- Data layer  (lib/store.ts)
  |     - owns ALL localStorage reads/writes
  |     - storage key: personal-budget:v1
  |     - seeds sample data on first run, validates parsed data,
  |       falls back to seed on corruption (NFR-5)
  |
  +-- Pure logic  (lib/calculations.ts)  <-- unit tested
        - monthlyTotals(transactions, month)
        - spendingByCategory(transactions, month)
        - budgetProgress(budget, transactions, month)
        - effectiveBillStatus(bill, today)   // derives Overdue
```

**Why this shape:** keeping every calculation in pure functions with no UI or
storage dependencies is what makes meaningful automated testing possible in a
2-hour project (NFR-6), and it is the boundary the engineer enforced when
reviewing AI-generated code — AI tools tend to inline arithmetic inside
components, which is untestable and was rejected during the audit pass.

> **Stack note / known risk:** the specified stack is Next.js + TypeScript +
> Tailwind, deployed on Vercel. Lovable, used for the first implementation
> pass, historically scaffolds Vite + React apps. If its output deviates, the
> deviation, the audit finding, and the accept-or-correct decision will be
> recorded in `docs/ai-workflow/ITERATIONS.md` and `architecture.md` will be
> updated to the as-built stack. The architecture above (pages / components /
> data layer / pure logic) is stack-independent and applies either way.

## 2. Data Model

```ts
type TransactionType = "income" | "expense";

interface Transaction {
  id: string;            // crypto.randomUUID()
  type: TransactionType;
  amount: number;        // > 0, USD, 2 decimal places
  category: string;      // from CATEGORIES list, free text rejected in UI
  date: string;          // ISO yyyy-mm-dd
  note?: string;
}

interface CategoryBudget {
  category: string;      // unique key
  monthlyLimit: number;  // > 0
}

type BillStatus = "planned" | "due-soon" | "paid";
// "overdue" is NOT stored. It is derived: status !== "paid" && dueDate < today.

interface Bill {
  id: string;
  name: string;
  amount: number;        // > 0
  dueDate: string;       // ISO yyyy-mm-dd
  category: string;
  status: BillStatus;
}

interface AppState { transactions: Transaction[]; budgets: CategoryBudget[]; bills: Bill[]; }
```

Default categories: Housing, Groceries, Transport, Utilities, Subscriptions,
Dining, Health, Entertainment, Income (income only), Other.

### Key design decision — Overdue is derived, not stored
Storing `overdue` as a fourth status creates impossible states (a paid bill
that is also overdue; a bill that stays "planned" forever after its date
passes). Deriving it from `dueDate` + `status !== paid` means time itself
moves a bill to Overdue with no user action and no background job — the
correct model for a client-only app. This was the engineer's correction to
the first AI design suggestion, which modelled four stored statuses.

## 3. UI / UX Design

### Layout and navigation
- Top header: app name "Personal Budget", month selector, nav to the four pages.
- Consistent page structure: page title, primary action (Add…), content.
- Responsive: dashboard cards stack on mobile; the kanban board scrolls
  horizontally on narrow screens rather than crushing columns.

### Visual design (approved by the engineer)
- Clean modern finance look; white / slate surfaces, **emerald green** accent
  for primary actions and positive balances.
- Semantic colours, always paired with text: red + "Over budget" label,
  amber + "Due soon", red outline + "Overdue" label (NFR-3 — colour alone is
  never the only signal).
- Currency: USD, formatted with `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`.

### Page designs
1. **Dashboard** — three summary cards (Income / Expenses / Balance), a
   spending-by-category chart (bar chart; no chart library heavier than needed),
   and a short "bills needing attention" strip linking to the board.
2. **Transactions** — form (type toggle, amount, category select, date, note),
   filter bar (category, month), list with edit/delete.
3. **Budgets** — one row per category: limit (editable), spent, progress bar,
   state label (On track / Near limit >=90% / Over budget >100%).
4. **Bill Payment Pipeline (kanban)** — four columns in workflow order
   (Planned -> Due Soon -> Paid, with Overdue as an attention column).
   Each `BillCard` shows name, amount, due date, category, and status label.
   Cards move by (a) HTML5 drag-and-drop and (b) a move menu on the card.
   Both paths call the same `moveBill(id, status)` function, so behaviour
   cannot diverge between them.

### Interaction decisions
- Delete actions require confirmation; edits happen in the same form used for creation (one form to learn, one form to test).
- Empty states explain themselves ("No bills in Paid yet — drag a paid bill here") instead of showing blank columns.
- Forms validate on submit and show the error next to the field; invalid data is never written to storage (FR-9).

## 4. Design Decisions and Tradeoffs

| Decision | Alternative rejected | Why |
|---|---|---|
| localStorage, no backend | Supabase / Firebase free tier | $0 and 2-hour constraint; no auth or privacy surface; sync is out of scope. Cost: no cross-device data — documented, accepted. |
| Derived Overdue status | Stored 4th status | Eliminates contradictory states; time-driven with no jobs. See §2. |
| Drag-and-drop **plus** button move | Drag only | Accessibility, touch/trackpad reliability, and testability (US-10). |
| Pure calculation module | Arithmetic inside components (typical AI output) | Unit-testable, single source of truth for totals used by 3 pages. |
| Sample data seeded on first run | Empty app on first run | Instructor and users can evaluate every feature immediately; data is labelled sample data and fully editable/deletable. |
| No chart library if a simple bar chart suffices | Recharts etc. by default | Less dependency weight and build risk in a short project; upgrade path noted in Future Work. |
| Single user, no auth | Login + sessions | See `security.md`: removing accounts removes the largest security risk class entirely. |

## 5. Future Work (explicitly not built)
Cloud sync/accounts, bank connections, recurring-bill auto-creation, reminders,
multi-currency, data export/import (CSV/JSON), and a native mobile app. These
are listed so the scope cut is visible as a decision, not an oversight.
