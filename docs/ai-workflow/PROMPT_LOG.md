# Prompt Log — AI-Assisted Workflow Evidence

Every prompt used on this project, in order, with its purpose, outcome, and the
matching screenshot file in `/screenshots/prompts/`. The engineer (Isaac)
captures the screenshots manually; file names below are the names to use.

| # | Date | Tool | Stage | Screenshot file | Purpose / outcome |
|---|---|---|---|---|---|
| P-01 | 2026-12-07 | Muse | Planning | `screenshots/prompts/P-01-project-kickoff.png` | Engineer briefed the project: assignment requirements, kanban requirement, free-tools / ~2-hour constraints, empty repo URL, and explicitly requested at least 5 clarifying questions before any building. Outcome: 7 clarifying questions (kanban meaning, stack, scope, auth, second AI tool, screenshots, visual style). |
| P-02 | 2026-12-07 | Muse | Planning | `screenshots/prompts/P-02-answers-round-1.png` | Engineer answered: Bill Payment Pipeline; Next.js + TypeScript + Tailwind on Vercel, localStorage; MVP approved; no auth; Lovable as the second tool (already connected to the repo); engineer screenshots prompts manually; visual style approved. Outcome: 4 follow-up questions on orchestration order, kanban interaction, Vercel ownership, course details. |
| P-03 | 2026-12-07 | Muse | Planning | `screenshots/prompts/P-03-answers-round-2.png` | Engineer answered: sequential (not simultaneous) tool use approved; drag-and-drop + button move approved; Vercel already connected to GitHub; course ITIS 5010, Prof. Fabio Nolasco, due Dec 6, 2026. Outcome: full SDLC plan presented for approval. |
| P-04 | 2026-12-07 | Muse | Planning | `screenshots/prompts/P-04-plan-approved.png` | Engineer approved the SDLC plan. Outcome: Muse drafted Stage 1–3 docs and the context files (`architecture.md`, `security.md`, `CLAUDE.md`) into a staging folder, to be merged into the repo **after** Lovable's first pass is committed (sequential rule). |
| P-05 | 2026-12-07 | Lovable (via Muse connector) | Implementation (pass 1) | `screenshots/prompts/P-05-lovable-build-prompt.png` | The engineer asked Muse to connect directly to Lovable and GitHub so the loop could run autonomously; after he granted both connectors and Lovable's write scopes, Muse created the Lovable project and sent the build prompt itself (full text below). Outcome: a runnable four-page app — but on TanStack Start/Vite instead of Next.js, with the project named "Pennywise Budget" in Lovable's metadata, stored Overdue status, no bill CRUD, no calculation module, and one token routing test. Full evidence: `LOVABLE_AUDIT.md`. |
| P-06 | 2026-12-07 | Lovable (via Muse connector) | Implementation (pass 2, correction) | `screenshots/prompts/P-06-lovable-correction-prompt.png` | Muse sent one correction prompt with eight fixes, each traceable to an audit finding: derived Overdue, pure `calculations.ts`, month selectors, bill CRUD + confirmations, transaction type toggle + validation messages, ≥90% budget state, sample-data label + metadata cleanup, and a real unit-test suite. Outcome: all eight applied; verification in `CORRECTION_VERIFY.md` (7/7 checks passed). |
| P-07 | 2026-12-07 | Muse | Testing | `screenshots/prompts/P-07-testing.png` | Muse downloaded the corrected source, installed dependencies (npm failed; Bun, the project's native lockfile, succeeded), and ran Vitest + tsc + production build locally. Outcome: 9/10 tests passed; the failing `budgetProgress` test exposed a floating-point defect (110.00000000000001%). Muse fixed it by rounding to two decimals in `calculations.ts`; re-run: 10/10 tests pass, tsc clean, build succeeds. Recorded in `docs/05-testing.md`. |
| P-08 | 2026-12-07 | Muse | Documentation | `screenshots/prompts/P-08-documentation.png` | Muse completed Stage 4/5/6 docs, updated `architecture.md` to the as-built stack, completed this log and `ITERATIONS.md`, wrote the final README (all six required sections), and pushed the assembled repository (app + docs + screenshots index) to GitHub via the GitHub connector. The live Lovable deployment was verified afterwards (dashboard loads with sample data and correct totals); a Vercel import of the repo remains an optional author step. |

## Full text of the Lovable build prompt (P-05)

> Build a personal budget web app called "Personal Budget" in Next.js, TypeScript, and Tailwind CSS. Single user, no login, data in localStorage.
>
> Pages: 1) Dashboard with total income, total expenses, balance, and spending-by-category chart. 2) Transactions: add/edit/delete income and expenses with date, amount, category, note, filter by category. 3) Budgets: set monthly limit per category with progress bars and over-budget warning. 4) Bill Payment Pipeline: a kanban board with columns Planned, Due Soon, Paid, Overdue. Each bill card shows name, amount, due date. Cards must be draggable between columns AND have a move button.
>
> Style: clean modern finance UI, emerald green accent, USD, responsive. Preload realistic sample data for December 2026 (rent, groceries, transport, subscriptions). Keep it simple, no backend, no auth, no extra features.

## Notes on method
- Prompts were written *from* the requirements (`docs/02-requirements.md`), not
  improvised in the tool — the Lovable prompt is a compressed specification.
- Any prompt that produces a wrong or out-of-scope result is kept in this log
  and analysed in `ITERATIONS.md`; failed prompts are evidence, not waste.
