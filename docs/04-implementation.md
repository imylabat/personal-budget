# Stage 4 — Implementation

**Project:** Personal Budget | **Course:** ITIS 5010 | **Instructor:** Prof. Fabio Nolasco

## Approach: two AI tools, sequential passes

Implementation was deliberately split into passes so each AI tool's output
could be evaluated before the next tool built on it (see
`docs/01-planning.md` §5). The engineer connected Muse to both Lovable and
GitHub through their official connectors, so Muse could drive the whole
loop — prompt Lovable, read its code back, audit it, correct it, test it, and
push the result — without the engineer acting as a copy-paste intermediary.

### Pass 1 — Lovable (first build)
- Muse created the Lovable project and sent one build prompt (P-05 in
  `docs/ai-workflow/PROMPT_LOG.md`), compressed directly from the
  requirements in `docs/02-requirements.md`.
- Lovable produced a runnable four-page app: Dashboard, Transactions,
  Budgets, Bill Payment Pipeline kanban, a localStorage store, seed data,
  and one routing test.
- It also deviated from the specification in documented ways (full evidence in
  `docs/ai-workflow/LOVABLE_AUDIT.md`): it used its default TanStack
  Start/Vite stack instead of the specified Next.js, named the project
  "Pennywise Budget" in its own metadata, stored "Overdue" as a bill status,
  omitted bill CRUD, and wrote no calculation module or meaningful tests.

### Audit — Muse (evaluation, not acceptance)
Muse downloaded all of Lovable's source via the connector and audited it
file-by-file against FR-1..FR-10 / US-01..US-13. Result: every headline
feature was demonstrably present, but the engineering substrate (data model,
month scoping, validation, pure logic, tests) was largely missing. The audit
produced a prioritised, five-item correction list.

### Pass 2 — Lovable (correction, directed by the audit)
Muse sent one correction prompt (P-06) containing eight fixes, each traceable
to an audit finding: derived Overdue status, a pure `src/lib/calculations.ts`,
month selectors, bill CRUD with confirmation, transaction type toggle +
validation messages, the ≥90% budget warning state, sample-data labelling and
metadata cleanup, and a real unit-test suite for the calculations.
Verification of this pass is recorded in
`docs/ai-workflow/CORRECTION_VERIFY.md` — all seven verification checks passed.

### Pass 3 — Muse (local fix + verification)
Muse downloaded the corrected source, installed dependencies, and ran the
test suite locally. One test failed (see `docs/05-testing.md`): a
floating-point precision bug in `budgetProgress`. Muse fixed it by rounding
the percentage to two decimals in `src/lib/calculations.ts`, after which all
10 tests passed and the production build succeeded.

## Stack decision made during implementation
The specified stack was Next.js. Lovable built TanStack Start + React + Vite
instead. **Decision: accept the as-built stack.** Rationale: the architecture
(pages / data layer / pure logic) is identical, the app meets every functional
requirement on this stack, and re-implementing on Next.js inside the remaining
time budget would have traded working, tested software for stack purity.
`architecture.md` was updated to describe the as-built system honestly, and
this tradeoff is analysed in the README's AI Engineering Analysis.

## Evolution summary
| Version | Source | State |
|---|---|---|
| v0 | Spec only | Planning, requirements, design docs + AI context files |
| v1 | Lovable pass 1 | Runnable app, spec deviations documented in audit |
| v2 | Lovable pass 2 | All audit fixes applied, unit tests added |
| v3 | Muse local pass | Precision bug fixed, 10/10 tests green, build verified, docs + README completed, pushed to GitHub |
