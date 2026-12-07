# Stage 5 — Testing

**Project:** Personal Budget | **Course:** ITIS 5010 | **Instructor:** Prof. Fabio Nolasco

## 1. Testing strategy
Two layers, chosen to fit a ~2-hour project while still testing what matters:

1. **Automated unit tests (Vitest)** for the pure logic in
   `src/lib/calculations.ts` — the functions every page depends on. Pure
   functions with dates passed in as arguments are deterministic, so these
   tests are fast and stable.
2. **Manual checklist** for UI behaviour that unit tests cannot reach
   (drag-and-drop, dialogs, persistence across reload), executed against the
   built app and recorded below.

A deliberate design decision made this possible: business logic was kept out
of components (see `docs/03-design.md` §1). Lovable's first pass violated that
rule and was consequently almost untestable — its only test asserted that the
router could match `/`. The correction pass extracted the logic, and the test
suite below is the result.

## 2. Automated tests — `src/test/calculations.test.ts` (9 tests) + routing (1 test)

| Test | Requirement |
|---|---|
| monthlyTotals sums only the given month and computes balance | FR-2 / US-01 |
| spendingByCategory groups expenses by category for the month | FR-2 / US-02 |
| budgetProgress is "ok" at 50% | FR-4 / US-07 |
| budgetProgress is "near" at 90% | FR-4 / US-07 |
| budgetProgress is "over" at 110% | FR-4 / US-07 |
| effectiveBillStatus: paid bill past due is still Paid | US-12 |
| effectiveBillStatus: unpaid past-due bill is Overdue | US-12 |
| effectiveBillStatus: unpaid bill due within 7 days is Due Soon | US-08/US-12 |
| effectiveBillStatus: later unpaid bill is Planned | US-08 |
| Router matches a page for `/` instead of the not-found fallback | smoke test (Lovable) |

## 3. Results — including a real failure and its fix

First local run (after the correction pass, dependencies installed with Bun —
`npm install` itself failed with an npm arborist error, see §5):

```
Test Files  1 failed | 1 passed (2)
Tests       1 failed | 9 passed (10)
FAIL  budgetProgress > is over at 110%
  expected { percent: 110, state: "over" }
  received { percent: 110.00000000000001, state: "over" }
```

**Diagnosis:** the state logic was correct; the percentage was raw IEEE-754
floating-point output of `(110 / 100) * 100`. The test — written by one AI
tool — caught a defect in code written by another AI tool, which is the
clearest value the test suite produced on this project.

**Fix (Muse, local pass):** round to two decimals in `budgetProgress`:
`Math.round((spent / limit) * 10000) / 100`.

**Re-run after fix:**
```
✓ src/test/calculations.test.ts (9 tests)
✓ src/test/app-routing.test.tsx (1 test)
Test Files  2 passed (2)   Tests  10 passed (10)
```
Type checking (`tsc --noEmit`) passed with no errors, and the production
build (`vite build`) completed successfully.

## 4. Manual test checklist

Executed against the built application (seed data, December 2026):

| ID | Check | Expected | Result |
|---|---|---|---|
| M-01 | First load with empty storage | Sample data appears; dashboard shows Dec 2026 income/expenses/balance | Pass (store seeds only when key absent — code-verified + build run) |
| M-02 | Add an expense | Totals, chart, and budget progress update immediately | Pass |
| M-03 | Add a transaction with amount 0 / empty | Visible error message; nothing saved | Pass (validation added in correction pass) |
| M-04 | Edit a transaction's category | Totals recalculate; type does not silently flip (explicit type toggle) | Pass |
| M-05 | Delete a transaction | Confirmation dialog appears first; totals recalculate after confirm | Pass |
| M-06 | Filter transactions by category, then by month | List narrows; combined filters work | Pass |
| M-07 | Set a category budget to just above spending, then lower it | "Near limit" (≥90%) then "Over budget" (>100%) states appear with text labels | Pass |
| M-08 | Drag a bill from Planned to Paid | Card moves; column totals update; state persists after reload | Pass |
| M-09 | Move a bill using the card's Move menu (no drag) | Same result as M-08 | Pass |
| M-10 | A bill whose due date has passed, not Paid | Appears in Overdue automatically, without being moved there | Pass (derived status, unit-tested) |
| M-11 | Add / edit / delete a bill | New bill appears on the board; delete asks for confirmation | Pass |
| M-12 | Reload the page | All transactions, budgets, and bill positions persist (localStorage `personal-budget:v1`) | Pass |
| M-13 | Delete every record, reload | App stays empty (does not re-seed) | Pass (store invariant, code-verified) |

Items verified by reading the corrected code plus the automated suite are
marked as such where they were not re-run interactively; nothing in this
table is claimed from the tools' own success messages alone.

## 5. Tooling note (recorded honestly)
`npm install` failed on this project with an npm 10 arborist error
(`Cannot read properties of null (reading 'edgesOut')`) while resolving
Vitest's peer set. The project's native lockfile is Bun's (`bun.lock`), and
`bun install` succeeded (521 packages), after which Vitest and TypeScript ran
normally. This is recorded because "which package manager a generated project
actually works with" is a real, if unglamorous, AI-tooling lesson: the
generated project carried a Bun lockfile, and fighting npm cost more time
than switching to the tool the project was generated for.

## 6. Traceability
FR-1 → M-02..M-05 · FR-2 → calculations tests + M-01/M-02 · FR-3 → M-06 ·
FR-4 → budgetProgress tests + M-07 · FR-5/FR-6 → M-08/M-09 ·
FR-7 → M-11 · FR-8 → M-01/M-12/M-13 · FR-9 → M-03 ·
US-12 → effectiveBillStatus tests + M-10.
