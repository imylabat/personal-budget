# Stage 2 — Requirements Engineering

**Project:** Personal Budget | **Course:** ITIS 5010 | **Instructor:** Prof. Fabio Nolasco

## 1. User Personas

### Persona 1 — Maya, 24, Graduate Student (primary)
- Income: part-time campus job + stipend, paid irregularly. Rent and subscriptions are fixed; food and transport vary.
- Goal: know, before the end of the month, whether she can afford a discretionary purchase.
- Pain point: bills are scattered across email and banking apps; she has paid a late fee twice.
- Needs: a one-screen monthly summary, category limits with visible warnings, and a bill board she can trust.

### Persona 2 — Daniel, 32, Early-Career Professional
- Income: single monthly salary. Multiple recurring bills (rent, utilities, car insurance, streaming, gym).
- Goal: make sure every bill is paid on time while building savings.
- Pain point: he tracks spending in a spreadsheet he forgets to update.
- Needs: fast transaction entry (under 30 seconds), and a pipeline view that makes an unpaid bill visually obvious.

### Persona 3 — Priya, 41, Household Budget Manager
- Manages shared household spending across groceries, utilities, school, and transport.
- Goal: keep each category under a monthly household limit.
- Pain point: no single view of "how much of the grocery budget is left."
- Needs: per-category budgets with progress bars and clear over-budget signals. No account or sharing features — she is the sole operator in this MVP, which is a documented limitation.

## 2. User Stories

Format: *As a [persona], I want [capability], so that [benefit].* Each story has testable acceptance criteria (AC).

**Dashboard**
- US-01 — As Maya, I want to see total income, total expenses, and balance for the current month on one screen, so that I know where I stand without calculating anything. AC: all three figures update immediately when a transaction is added, edited, or deleted.
- US-02 — As Daniel, I want spending grouped by category in a chart, so that I can see what is driving my expenses. AC: chart totals equal the sum of expense transactions per category for the selected month.

**Transactions**
- US-03 — As Daniel, I want to add an income or expense with date, amount, category, and a short note in under 30 seconds, so that I actually keep the log up to date. AC: required fields are amount, date, category, type; note is optional; invalid amounts (empty, zero, negative, non-numeric) are rejected with a message.
- US-04 — As Maya, I want to edit or delete a transaction I entered incorrectly, so that my totals stay trustworthy. AC: totals and chart recalculate after edit/delete; delete asks for confirmation.
- US-05 — As Priya, I want to filter transactions by category and month, so that I can review one part of the budget at a time. AC: filters combine; clearing filters restores the full list.

**Category Budgets**
- US-06 — As Priya, I want to set a monthly spending limit per category, so that I can plan the household budget in advance. AC: a limit can be created, changed, and removed; limits are stored per category.
- US-07 — As Maya, I want a progress bar and a clear warning when a category is near or over its limit, so that I can change behaviour before the month ends. AC: progress = spent / limit for the current month; visual warning state at >= 90% and a distinct over-budget state at > 100%.

**Bill Payment Pipeline (Kanban)**
- US-08 — As Daniel, I want my bills on a board with columns Planned, Due Soon, Paid, and Overdue, so that an unpaid bill is impossible to miss. AC: every bill appears in exactly one column; the column reflects its status.
- US-09 — As Daniel, I want to drag a bill card to another column when its status changes, so that updating the board feels like moving real work. AC: dragging a card to a column changes its status and persists after page reload.
- US-10 — As Maya, I want to move a bill with a button as well as by dragging, so that I can use the board on a trackpad / touch device and with keyboard navigation. AC: each card offers a move control listing target columns; the result is identical to a drag.
- US-11 — As Priya, I want to add a bill with name, amount, due date, and category, and delete a bill that no longer applies, so that the board reflects my real obligations. AC: new bills start in Planned unless their due date already places them in Due Soon / Overdue; deletion is confirmed.
- US-12 — As Maya, I want a bill whose due date has passed and is not Paid to stand out as Overdue, so that I act on it first. AC: overdue is derived from due date + status, is visually distinct, and a bill marked Paid never shows as Overdue.

**Data**
- US-13 — As any user, I want my data to still be there when I reopen the app, without creating an account, so that using the app has no signup friction. AC: transactions, budgets, and bills persist in localStorage across reloads; first run loads clearly-labelled sample data that can be edited/deleted like real data.

## 3. Functional Requirements

| ID | Requirement | Priority | Stories |
|---|---|---|---|
| FR-1 | Record income/expense transactions (date, amount, category, type, optional note); full CRUD | Must | US-03, US-04 |
| FR-2 | Monthly dashboard: income total, expense total, balance, spending-by-category chart | Must | US-01, US-02 |
| FR-3 | Filter transactions by category and by month | Must | US-05 |
| FR-4 | Per-category monthly budget limits with progress and >=90% / >100% warning states | Must | US-06, US-07 |
| FR-5 | Kanban board with exactly four columns: Planned, Due Soon, Paid, Overdue | Must | US-08 |
| FR-6 | Move bill cards by HTML5 drag-and-drop and by an on-card move control; both persist | Must | US-09, US-10 |
| FR-7 | Bill CRUD (name, amount, due date, category); status derived/persisted consistently | Must | US-11, US-12 |
| FR-8 | Persist all data in localStorage under a versioned key; seed sample data on first run only | Must | US-13 |
| FR-9 | Input validation on all forms; no silent acceptance of invalid amounts or missing required fields | Must | US-03 |
| FR-10 | Reset-to-sample-data action (nice-to-have if time permits; otherwise Future Work) | Could | US-13 |

## 4. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Performance | Initial page interactive in under ~2s on a typical laptop connection; all interactions (add, filter, drag) feel instant — all data is local, no network calls in normal use. |
| NFR-2 | Usability | Core task (add a transaction) completable in under 30 seconds; board usable without drag (button move) for trackpad/touch/keyboard users. |
| NFR-3 | Accessibility | Semantic headings, labelled form fields, visible focus states, colour is never the only signal (overdue/over-budget also use text labels). |
| NFR-4 | Privacy / Security | No accounts, no passwords, no bank credentials, no data leaves the browser. See `security.md`. Sample data only — no real financial data in the repo or screenshots. |
| NFR-5 | Reliability | App must not lose or corrupt data on reload; malformed stored data falls back to sample data rather than crashing. |
| NFR-6 | Maintainability | Business logic (totals, budget progress, bill status) lives in pure, unit-tested functions in `lib/calculations.ts`, separate from UI components. |
| NFR-7 | Portability | Runs in current Chrome, Edge, Firefox, and Safari; responsive from mobile width to desktop. |
| NFR-8 | Cost | Total running cost $0: free GitHub, free Vercel tier, no paid APIs or services. |

## 5. Requirements Traceability (summary)

Every Must FR maps to at least one user story above and to at least one test in
`docs/05-testing.md` (FR-1..FR-9 → unit tests for calculation/status logic +
manual checklist items M-01..M-12). The full matrix is completed in Stage 5,
once the implementation is final, so it traces to real test results rather
than planned ones.

## 6. Open Questions Resolved During Requirements

- *Should "Overdue" be a status a user sets, or derived?* Resolved in design (Stage 3): a bill stores a manual status of Planned / Due Soon / Paid; Overdue is **derived** at render time from due date + not Paid. This prevents the contradictory state "Paid and Overdue" (US-12).
- *Is drag-and-drop alone enough?* No — see US-10. Requiring a button alternative was an engineer decision after questioning the AI's drag-only first suggestion; recorded in `docs/ai-workflow/ITERATIONS.md`.
