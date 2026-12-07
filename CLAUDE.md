# CLAUDE.md — Instructions for AI Coding Agents on This Project

This file is the standing context given to every AI tool that touches this
repository (Muse, Lovable). It exists so AI output stays inside the
specification instead of drifting toward each tool's defaults.

## Project
Personal Budget — ITIS 5010 final project. Single-user budgeting web app with
a kanban-style Bill Payment Pipeline. Read first: `docs/01-planning.md`,
`docs/02-requirements.md`, `docs/03-design.md`, `architecture.md`, `security.md`.

## Hard rules
1. Stack: Next.js + TypeScript + Tailwind. Client-only. No backend, no auth,
   no database, no paid services or paid dependencies.
2. Data lives in localStorage under key `personal-budget:v1`, accessed **only**
   through `lib/store.ts`.
3. All money/date/status logic lives in pure functions in
   `lib/calculations.ts`. Do not put arithmetic in components. Pass `today`
   in as an argument; never call `Date.now()` inside a calculation.
4. `overdue` is derived (`status !== "paid" && dueDate < today`), never stored.
5. Amounts are positive numbers; income vs expense is expressed by `type`.
6. Dates in storage and logic are ISO `yyyy-mm-dd` strings.
7. Bill cards must be movable by drag-and-drop **and** by an on-card move
   control; both call the same `moveBill(id, status)` function.
8. Never use `dangerouslySetInnerHTML`. Escape user text by rendering it normally.
9. Validate every form input. Never write invalid data to storage.
10. Keep scope frozen to the MVP in `docs/01-planning.md` §2. Suggest new
    features in a Future Work note instead of building them.

## Style
- TypeScript strict; no `any` without a comment explaining why.
- Small components, props over global state, semantic HTML, labelled inputs.
- Currency formatting only via `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`.
- Emerald accent; status colours always paired with a text label.

## Workflow for AI agents
- Work sequentially: one agent's pass is committed before the next begins.
- Log every prompt and its outcome in `docs/ai-workflow/PROMPT_LOG.md`.
- Log every rejected or corrected AI suggestion in
  `docs/ai-workflow/ITERATIONS.md` — including your own mistakes.
- Run the tests in `/tests` after changing `lib/calculations.ts` and report results honestly.
