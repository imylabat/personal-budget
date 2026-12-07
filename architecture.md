# Architecture — Personal Budget

> Context file used to guide AI coding tools on this project. If the as-built
> code deviates from this document, update this document and record the
> deviation and the reason in `docs/ai-workflow/ITERATIONS.md`.

## Stack (as built — updated after implementation)
- **TanStack Start + React 19 + Vite + TypeScript + Tailwind CSS v4**
  The specified stack was Next.js; Lovable, used for the first implementation
  pass, built on its default TanStack Start stack instead. The deviation was
  caught in audit and **accepted deliberately**: the layered architecture
  below is unchanged, every functional requirement is met, and migrating
  frameworks inside the project time budget would have risked a working,
  tested app for stack purity. See `docs/04-implementation.md` and the
  README's AI Engineering Analysis.
- Client-only data: no database, no authentication, no app data API in the MVP
  (the framework's SSR shell exists, but all user data is browser-local)
- Persistence: browser localStorage, key `personal-budget:v1`
- Deployment: Vercel free tier from GitHub `main`; the app is also published
  from Lovable
- Tests: Vitest for the pure logic module (10 tests, all passing)

## Layers
1. **Routes** (`src/routes/`) — page composition: `index.tsx` (Dashboard),
   `transactions.tsx`, `budgets.tsx`, `bills.tsx` (kanban), `__root.tsx` (shell/nav).
   No business arithmetic beyond calling the logic layer.
2. **Components** (`src/components/`, incl. shadcn/ui under `src/components/ui/`) —
   presentation and user interaction. Components do not read localStorage directly.
3. **Data layer** (`src/lib/budget-store.tsx`) — the only module allowed to touch
   localStorage. Loads, seeds (first run only), and saves the whole app state
   through a React context provider.
4. **Pure logic** (`src/lib/calculations.ts`) — monthly totals, spending by category, budget progress, effective bill status. No imports from React, no I/O, no `Date.now()` inside functions (today is passed in, so tests are deterministic).

## Data model
See `docs/03-design.md` §2. Canonical types live in `src/lib/budget-store.tsx`
(stored data) and `src/lib/calculations.ts` (logic):
`Transaction`, `Bill`, `StoredBillStatus` ("Planned" | "Due Soon" | "Paid").
`Overdue` is a derived display status, never a stored value.

## Invariants AI tools must preserve
- Amounts are numbers > 0; sign is expressed by `type` / context, never by a negative amount.
- Dates are ISO `yyyy-mm-dd` strings everywhere in storage and logic.
- Every state change goes through the data layer and is persisted immediately.
- Drag-and-drop and the move-button on a bill card call the same `moveBill` function.
- Deleting the last sample record must not re-seed sample data (seeding happens only when the storage key is absent).

## Non-goals
No backend, no auth, no network calls, no analytics, no paid dependencies.
