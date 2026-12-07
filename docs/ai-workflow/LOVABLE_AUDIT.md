# Lovable First-Pass Audit — Personal Budget

**Auditor:** Muse (second-pass agent), 2026-12-07
**Subject:** Lovable project `415024f0-2f3d-4eca-82d3-6f7d772eebaa` ("Pennywise Budget"), workspace `402bb7a5182832d5b420`, latest commit `5ed6198951396da98fb5ae93d94e2be11101fcf9`
**Method:** All application source files were downloaded via the Lovable API (`read_file`) to `lovable-source/` and read in full. Findings below cite file paths from that download. `src/components/ui/*` (the stock shadcn/ui library, ~50 files) was listed but not downloaded, per audit scope.
**Reference spec:** `docs/02-requirements.md` (FR/NFR/US numbering) and `docs/03-design.md`.

---

## 1. Actual stack vs. specified stack

**Verdict: stack deviation confirmed — Lovable ignored the Next.js instruction entirely.**

| | Specified (02/03 docs) | Actual (evidence) |
|---|---|---|
| Framework | Next.js (App Router) | **TanStack Start 1.168.61** — `package.json` dependencies: `@tanstack/react-start`, `@tanstack/react-router` 1.170.42, `@tanstack/router-plugin`. The string `next` appears nowhere in `package.json`. |
| Build tool | Next.js built-in | **Vite 8.1.7** with `@lovable.dev/vite-tanstack-config` 2.28.0 (`vite.config.ts`); `package.json` name is literally `"tanstack_start_ts"` (Lovable's template name). |
| Routing | `app/` pages | File routes in `src/routes/` (`__root.tsx`, `index.tsx`, `transactions.tsx`, `budgets.tsx`, `bills.tsx`) + generated `src/routeTree.gen.ts`, wired in `src/router.tsx`. |
| Rendering | Client-only, no server (03-design §1) | **SSR with a server entry**: `src/server.ts` (fetch handler wrapping the TanStack server entry) and `src/start.ts` (CSRF + error middleware) exist and are active; `vite.config.ts` comments state Nitro builds with "cloudflare as a default target". There is no `index.html` and no `src/main.tsx` (both return 404 from the Lovable API — consistent with TanStack Start, not a missing-file error). |
| Language / styling | TypeScript + Tailwind | ✅ TypeScript (strict `tsconfig.json`) + Tailwind CSS v4 via `@tailwindcss/vite`, tokens in `src/styles.css`. |
| Tests | Vitest | ✅ Vitest 4.1.12 + jsdom + Testing Library (`vitest.config.ts`, `src/test/setup.ts`). |
| Extra platform deps | "Minimal dependency footprint" (03-design §4) | ❌ ~90 dependencies: the full Radix/shadcn set, `recharts`, `react-hook-form`, `zod`, `embla-carousel-react`, `vaul`, `cmdk`, `input-otp`, `sonner`, `date-fns`, `@tanstack/react-query`, etc. Most are unused by the four app pages. |

The stack-independent architecture (pages / data layer / logic separation) was only partly honoured — see §6.

## 2. Project name: "Pennywise Budget" vs. specified "Personal Budget"

**Verdict: the wrong name exists only in Lovable's project metadata, not in the shipped code/UI.**

- `get_project` for the project returns `"name": "Pennywise Budget"` and a description beginning *"Pennywise Budget is a personal budgeting app…"*. Lovable invented this name; it was never in any prompt or spec.
- A full-text search of every downloaded source file finds **zero** occurrences of "Pennywise". The app itself correctly says **"Personal Budget"** everywhere it is visible:
  - `src/routes/__root.tsx` — header brand text "Personal Budget", `<title>Personal Budget</title>`, `og:title`.
  - `src/routes/index.tsx`, `transactions.tsx`, `budgets.tsx`, `bills.tsx` — every page title is "… — Personal Budget".
- Related placeholder residue in `src/routes/__root.tsx`: meta `author` is `"Lovable"` and `twitter:site` is `"@Lovable"`; the code comment above the head block even says *"Replace these placeholders with the app's name and description when first building the app."*
- `package.json` name is the template default `"tanstack_start_ts"`, not either name.

**Impact:** cosmetic for the app, real for submission hygiene — the Lovable project, its preview URL slug, and any Lovable-generated documentation will keep calling the project "Pennywise Budget" until renamed in Lovable.

## 3. MVP feature audit

### 3.1 Dashboard totals + category chart — ⚠️ PARTIAL
Evidence: `src/routes/index.tsx`.
- ✅ Three summary cards (Total income / Total expenses / Balance) computed from the store and re-rendered on every state change (US-01's "updates immediately" holds).
- ❌ **No month scoping.** Totals are `transactions.filter(...).reduce(...)` over *all* transactions ever recorded. FR-2/US-01 require the *current/selected month*, and there is no month selector anywhere in the app (the header in `src/routes/__root.tsx` has nav only, contra 03-design §3). It looks correct only because all seed data is in Dec 2026.
- ⚠️ Category chart is present but is a Recharts **pie chart** (`PieChart`/`Pie` in `index.tsx`); 03-design §3 specified a bar chart and §4 said to avoid a chart library if a simple bar suffices. Chart totals are likewise all-time, not monthly (US-02 AC not met).
- ❌ The design's "bills needing attention" strip linking Dashboard → board is absent.

### 3.2 Transactions CRUD + filter — ⚠️ PARTIAL
Evidence: `src/routes/transactions.tsx`.
- ✅ Add / edit (shared dialog form) / delete all work through `setData`; list is sorted newest-first; category filter exists.
- ❌ **No month filter** (FR-3 / US-05 require category *and* month filters that combine). Only a single category `Select` exists.
- ❌ **No type control.** There is no income/expense toggle in the form; `save()` *derives* type from the category: `type: editing.category === "Income" ? "income" : "expense"`. Deviates from the data model in 03-design §2 (type is a user-chosen field) and produces surprising behaviour: re-categorising a transaction silently flips its sign in the totals.
- ❌ **Delete has no confirmation** — `remove()` runs directly from the trash button (US-04 AC explicitly requires confirmation).

### 3.3 Budgets: progress + over-budget warning — ⚠️ PARTIAL
Evidence: `src/routes/budgets.tsx`.
- ✅ Per-category limit is editable inline; `Progress` bar shows spent/limit; over-budget state is real and well signalled: red card border, red bar, and a text warning with icon — *"Over budget by $X"* (good NFR-3 practice: not colour-only).
- ❌ **No near-limit (≥90%) warning state** (FR-4 / US-07 require two thresholds: ≥90% warning, >100% over). Only the >100% state exists.
- ❌ **Month is hard-coded**: spent is computed with `t.date.startsWith("2026-12")` and the page subtitle literally reads "Monthly limits for December 2026". Any transaction outside Dec 2026 silently never counts toward a budget — while the Dashboard counts it. The two pages disagree about the same data.
- ⚠️ Budgets are stored as `Record<string, number>` keyed by category, not the spec's `CategoryBudget[]` (§5). "Removing" a limit is only possible by blanking it to 0 ("No limit set"); there is no add/remove-category flow — the page renders exactly the five fixed `EXPENSE_CATEGORIES`.

### 3.4 Kanban Bill Payment Pipeline — ✅ PRESENT, with a data-model defect (§5)
Evidence: `src/routes/bills.tsx`, `BILL_COLUMNS` in `src/lib/budget-store.tsx`.
- ✅ Exactly four columns, in order: **Planned, Due Soon, Paid, Overdue** (FR-5).
- ✅ **Drag-and-drop**: cards are `draggable`, `onDragStart` puts the bill id in `dataTransfer`, columns handle `onDragOver`/`onDrop` with a highlight state.
- ✅ **Move button**: every card has a "Move to" dropdown (`DropdownMenu`) listing the other columns. Both paths call the **same** `move(id, status)` function — exactly the design requirement in 03-design §3/§4 (FR-6 fully met; this is the strongest part of the build).
- ✅ Cards show name, amount, due date, and category badge; each column header shows a count-equivalent (column total in USD) and empty columns say "Drop bills here".
- ❌ **No bill CRUD**: there is no Add Bill form, no edit, and no delete anywhere in `bills.tsx` (FR-7 / US-11 not met). The board can only re-shuffle the seven seed bills.
- ⚠️ Column membership is purely the stored `status` field — see §5 for why that breaks US-12.

### 3.5 localStorage persistence — ✅ PRESENT, one spec deviation
Evidence: `src/lib/budget-store.tsx` (`BudgetProvider`).
- ✅ All state (transactions, budgets, bills) persists to localStorage and reloads on mount; a `loaded` flag correctly prevents the save effect from overwriting stored data with seed data before the load effect runs.
- ⚠️ Storage key is **`personal-budget-v1`**; the spec (03-design §1, FR-8) specified the versioned key **`personal-budget:v1`**. It is versioned in spirit (suffix `-v1`), not in the specified format.
- ⚠️ Corrupt-data handling is half of NFR-5: a `JSON.parse` throw is caught, but a *syntactically valid, wrongly shaped* value is cast `as Data` with no validation and used as-is, so malformed storage can crash renders instead of falling back to seed.
- ✅ Deleting every record does **not** re-seed (seeding happens only from the absent-key initial state), matching the invariant in `CLAUDE.md`.

### 3.6 December 2026 sample data — ✅ PRESENT, unlabelled
Evidence: `SEED` in `src/lib/budget-store.tsx`.
- ✅ 11 transactions (2 income incl. $4,200 salary on 2026-12-01, 9 expenses), 5 category budgets, and 7 bills — all dated Dec 2026, realistic amounts/vendors (rent $1,650, Trader Joe's, Netflix…).
- ✅ Seed bills deliberately cover all four kanban columns (2 Paid, 1 Overdue, 2 Due Soon, 2 Planned).
- ❌ Sample data is **not labelled as sample** anywhere in the UI (US-13 AC: "clearly-labelled sample data"). First-run users cannot distinguish seed from real data, and there is no reset-to-sample action (FR-10, "Could" priority — acceptable to omit, noted for completeness).

## 4. Feature scorecard

| Feature (spec ref) | Status |
|---|---|
| Dashboard totals (FR-2, US-01) | ⚠️ Partial — no month scoping/selector |
| Spending-by-category chart (FR-2, US-02) | ⚠️ Partial — pie not bar, all-time not monthly |
| Transactions CRUD (FR-1, US-03/04) | ⚠️ Partial — no type toggle, no delete confirmation |
| Transaction filters (FR-3, US-05) | ⚠️ Partial — category only, no month |
| Category budgets + progress (FR-4, US-06/07) | ⚠️ Partial — no ≥90% state, hard-coded month |
| Kanban, 4 columns (FR-5, US-08) | ✅ Present |
| Drag-and-drop **and** move button (FR-6, US-09/10) | ✅ Present — single shared `move()` |
| Bill CRUD (FR-7, US-11) | ❌ Missing — move-only board |
| Overdue derivation (US-12) | ❌ Missing — stored status (see §5) |
| localStorage persistence (FR-8, US-13) | ✅ Present — key format deviates |
| Form validation with messages (FR-9, US-03) | ❌ Missing — silent rejection (see §7) |
| Dec 2026 sample data (US-13) | ✅ Present — not labelled as sample |

## 5. Data model

Evidence: `src/lib/budget-store.tsx`.

- **Bill status / Overdue — stored, not derived. This is the audit's most important finding.** `BillStatus = "Planned" | "Due Soon" | "Paid" | "Overdue"` is a stored field on every bill, and `bills.tsx` files cards by `b.status === col`. 03-design §2 explicitly rejected this model ("`overdue` is NOT stored. It is derived") because a stored Overdue can contradict the calendar. Consequences visible in the code:
  - A bill in Planned whose due date passes **never becomes Overdue on its own** — nothing in the codebase compares `dueDate` to today. The seed's Overdue bill (Water & Sewer, due 2026-12-05, status manually set to `"Overdue"`) only *looks* derived.
  - US-12's acceptance criteria ("overdue is derived from due date + status; a Paid bill never shows as Overdue") are met only by manual discipline, not by construction.
  - Status strings are display-cased (`"Due Soon"`) rather than the spec's kebab-case codes (`"due-soon"`), coupling storage format to UI copy.
- **Categories**: `CATEGORIES = ["Income", "Rent", "Groceries", "Transport", "Subscriptions", "Utilities"]` (6). Spec (03-design §2) listed 10: Housing, Groceries, Transport, Utilities, Subscriptions, Dining, Health, Entertainment, Income, Other. Lovable renamed Housing → Rent and dropped Dining, Health, Entertainment, and Other. `EXPENSE_CATEGORIES` is derived by filtering out `"Income"`.
- **Transactions**: shape matches spec except `note` is required (`note: string`) rather than optional, and `category` is the closed `Category` union.
- **Budgets**: `Record<string, number>` instead of `CategoryBudget[]` (see §3.3).
- **IDs**: `newId()` is `Math.random().toString(36).slice(2, 10)` — 8 base-36 chars from `Math.random`; 03-design §2 specified `crypto.randomUUID()`. Collision-prone in principle, low-risk at this scale.
- **Storage key**: `personal-budget-v1` (see §3.5).
- **Formatting helpers**: `usd()` uses `Number.toLocaleString("en-US", { style: "currency", currency: "USD" })` instead of the specified `Intl.NumberFormat` — functionally equivalent output, noted as a literal-spec deviation only.

## 6. Calculations: inline, not pure/testable

**Verdict: NFR-6 / 03-design §1 not met. There is no `lib/calculations.ts`, and no pure logic module exists anywhere in the project.**

- Dashboard totals and per-category sums are `filter`/`reduce` chains **inline in the `Dashboard` component** (`src/routes/index.tsx`).
- Budget spent/progress arithmetic is inline in the `Budgets` component (`src/routes/budgets.tsx`), including the hard-coded `"2026-12"` month prefix.
- Bill column totals are inline in `src/routes/bills.tsx`.
- `src/lib/budget-store.tsx` is a React context provider (state + persistence + formatting helpers), not a logic layer; its functions are not unit-tested.
- Because the same "monthly total" concept is implemented independently on two pages, they already disagree (Dashboard: all-time; Budgets: Dec-2026-only) — precisely the failure mode the pure-module rule was written to prevent.

## 7. Tests present

Evidence: `src/test/app-routing.test.tsx`, `src/test/setup.ts`, `vitest.config.ts`.

- There is exactly **one test**: *"matches a page for / instead of falling back to not found"*. It builds a TanStack router from `routeTree.gen` and asserts `router.matchRoutes("/")` does not resolve to the root route. It deliberately does not render or run loaders (the file's own comment explains jsdom/network constraints).
- It tests **routing scaffolding only** — zero tests for totals, budget progress, bill status/overdue, filtering, validation, or persistence. The Stage-2 traceability plan (unit tests for FR-1..FR-9 logic) cannot be satisfied by this suite.
- `setup.ts` is standard: jest-dom matchers plus `scrollTo`/`matchMedia` stubs. `vitest.config.ts` is correctly configured (jsdom, globals, `@` alias).

## 8. Out-of-scope extras Lovable added

1. **Server-side rendering + server middleware** (`src/server.ts`, `src/start.ts`, `src/lib/error-capture.ts`, `src/lib/error-page.ts`): CSRF middleware, an SSR error wrapper, and Nitro/Cloudflare build targeting — all for an app whose spec is client-only with no server functions to protect.
2. **Lovable error telemetry**: `src/routes/__root.tsx`'s error component calls `reportLovableError(...)` (`src/lib/lovable-error-reporting.ts`) on every render error. Budget data itself never leaves the browser, but this is a third-party network call the "no data leaves the browser / no trackers" requirement (NFR-4) did not contemplate.
3. **TanStack Query**: installed, a `QueryClient` is created per request in `src/router.tsx` and provided in `__root.tsx` — and never used for any data (all data comes from the budget context).
4. **Full shadcn/ui library** (~50 components under `src/components/ui/`) plus heavy unused deps (carousel, OTP input, command palette, drawer, resizable panels…) in a four-page app.
5. **Recharts** pie chart where the design said a simple bar chart and no heavy chart library.
6. **Dark-mode token set** in `src/styles.css` (`.dark` block) — harmless, but unrequested surface area.
7. Stock Lovable **README.md** ("Welcome to your Lovable project") — boilerplate, contains none of the assignment-required README sections; will need full replacement.

What Lovable did *not* add is also worth recording: no auth, no database, no paid services, no bank connections — the scope exclusions in 01-planning were respected.

## 9. Bugs and defects spotted by reading

1. **Silent form rejection (FR-9 violation).** `transactions.tsx` `save()`: `if (!editing || !(editing.amount > 0) || !editing.date) return;` — clicking Save with a zero/empty amount does nothing at all: no message, dialog stays open. US-03's AC requires invalid amounts to be "rejected with a message".
2. **Type silently derived from category** (§3.2): editing a transaction's category to/from "Income" flips income↔expense without telling the user.
3. **Amount input data loss**: `onChange` does `parseFloat(e.target.value) || 0`, so intermediate input states are coerced to 0 and the field displays `editing.amount || ""`; typing is fragile (e.g. clearing the field or entering "0." mid-edit).
4. **Overdue never happens automatically** (§5): time passing changes nothing; the board's most important column depends on the user manually moving cards into it.
5. **Cross-page month inconsistency**: Dashboard counts all transactions of all time; Budgets counts only `2026-12`; Transactions lists everything. Three pages, three different answers to "this month".
6. **First-paint / hydration flash of seed data**: `BudgetProvider` initialises state to `SEED` and only swaps in stored data in a post-mount `useEffect`. Because the app is server-rendered, the SSR HTML itself contains the seed figures, and *every* load — including for a user who deleted all seed data — first paints the sample numbers before correcting. No hydration mismatch (server and first client render agree on SEED), but the flash is guaranteed, and screen readers/SEO see sample data as content.
7. **Unvalidated stored data**: `JSON.parse(raw) as Data` with no shape check (§3.5) — a hand-edited or older-version payload can put `undefined` fields into renders (e.g. `bills.filter` would throw if `bills` is missing, landing on the root error page).
8. **localStorage write failures unhandled**: the save effect's `localStorage.setItem` has no try/catch (the load path has one); a quota/privacy-mode throw inside the effect surfaces as an uncaught render-cycle error.
9. **No delete confirmation** for transactions (§3.2), and **no bill deletion at all** (§3.4) — asymmetric CRUD.
10. **Progress bar caps at 100%** (`Math.min(100, …)`) with no ≥90% visual state, so "nearly over" and "just started" differ only in bar length (see §3.3).
11. **Drag-and-drop is mouse-only HTML5 DnD** — unusable by touch; mitigated by the move dropdown (which is why the dual-path requirement mattered), but cards give no hint the dropdown exists beyond a small icon button.
12. **Placeholder metadata** (`author: Lovable`, `twitter:site: @Lovable`, §2) would ship to production as-is.

## 10. Summary judgement

Lovable produced a coherent, runnable four-page app that *demonstrates* every headline feature and nails the kanban interaction design (dual move paths, one shared `move()`), with good seed data and working persistence. It missed the engineering substrate the spec cared about: the specified framework, the derived-Overdue data model, month scoping, bill CRUD, validation feedback, delete confirmation, and a pure, tested calculation layer — and its only test checks that the router routes. The gap pattern is consistent: **surface features present, specification details dropped**, which is exactly what the second-pass correction stage (Stage 4b) needs to fix, in this priority order:

1. Derive Overdue (and auto–Due Soon) from `dueDate`; keep stored status to Planned/Paid-style manual states per 03-design §2.
2. Extract `lib/calculations.ts` (monthly totals, by-category, budget progress with ≥90% state, effective bill status) with `today`/`month` parameters; use it on all pages; add unit tests.
3. Add bill add/edit/delete and transaction delete confirmation; add form validation messages.
4. Add a month selector and scope Dashboard/Budgets to it.
5. Rename the Lovable project to "Personal Budget", fix placeholder meta, label sample data, replace the stock README.
