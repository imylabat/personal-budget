# Personal Budget

A single-user personal budgeting web application with a kanban-style **Bill Payment Pipeline**, built entirely through AI-assisted software engineering for **ITIS 5010 — Professor Fabio Nolasco — Final Project (due December 6, 2026)**, by Isaac Mylabathula.

**Live app:** https://budget-bills-balance-board.lovable.app
**Repository:** https://github.com/imylabat/personal-budget
**Deployment:** published via Lovable (link above). This repository is also ready to import into Vercel's free tier — the author's Vercel account is connected to GitHub, and importing this repo there is the only remaining step, left as the author's option since the app is already live.

---

## 1. Project Overview

**Name:** Personal Budget

**Purpose:** Help one user answer three questions at a glance — *How much came in and went out this month? Am I within the limits I set per category? Which bills are planned, due soon, paid, or overdue?*

**Main features:**
- **Dashboard** — total income, total expenses, and balance for a selected month, a spending-by-category chart, and a note when sample data is showing
- **Transactions** — add / edit / delete income and expenses with an explicit income/expense toggle, date, amount, category, and note; filter by category and by month; validation messages and delete confirmations
- **Category Budgets** — a monthly limit per category with progress bars and three labelled states: *On track*, *Near limit* (≥ 90%), and *Over budget* (> 100%)
- **Bill Payment Pipeline (kanban)** — bills as cards in four columns: **Planned, Due Soon, Paid, Overdue**. Cards move by drag-and-drop *and* by an on-card Move menu (both call the same function). **Overdue is derived from the due date, never stored** — an unpaid bill becomes Overdue on its own when its date passes, and a Paid bill can never be Overdue
- **Persistence** — everything is stored in browser localStorage (`personal-budget:v1`); no account, no backend, no data leaves the browser. Realistic sample data for December 2026 is loaded on first run and can be edited or deleted like real data

## 2. Architecture Summary

**As-built stack:** TanStack Start + React 19, TypeScript, Vite, Tailwind CSS v4, Vitest. Published from Lovable (live link above); the GitHub repository is Vercel-ready for a free-tier import.

> **Honest note:** the *specified* stack was Next.js. Lovable, used for the first implementation pass, built on its own default stack instead. The deviation was caught by audit, evaluated, and deliberately accepted — the architecture below is identical either way, and re-implementing would have risked a working, tested app inside the project time budget. The full reasoning is in §4 and `docs/04-implementation.md`.

**Layers:**
- **Routes** (`src/routes/`) — one file per page: Dashboard, Transactions, Budgets, Bills (kanban), plus the root shell/navigation
- **Components** (`src/components/`) — presentation and interaction, including shadcn/ui primitives
- **Data layer** (`src/lib/budget-store.tsx`) — the only code that touches localStorage; seeds sample data on first run only, saves every change immediately
- **Pure logic** (`src/lib/calculations.ts`) — monthly totals, spending by category, budget progress, and effective bill status as pure, unit-tested functions with dates passed in as arguments

**Key design decisions** (full table in `docs/03-design.md`): localStorage over a backend (zero cost, zero privacy surface); Overdue derived rather than stored (eliminates contradictory states); drag-and-drop *plus* a button alternative (accessibility and testability); calculations extracted from components (so they can be unit-tested); sample data seeded on first run (every feature is immediately evaluable).

## 3. AI Models and Tools Used

| Tool / Model | Role in this project |
|---|---|
| **Muse** (Muse Spark, by Meta) — planning, requirements, design, orchestration, audit, testing, documentation | Wrote the Stage 1–3 SDLC documents and the AI context files; connected to Lovable and GitHub via their official connectors and drove the whole loop autonomously: created the Lovable project, sent its build and correction prompts, downloaded and audited its code file-by-file, ran the test suite locally, fixed the one failing test's underlying bug, wrote the final documentation, and pushed this repository |
| **Lovable** (AI app builder) — implementation | First pass: generated the complete four-page application, localStorage store, and seed data from a single specification-derived prompt. Second pass: applied an eight-item correction list produced by Muse's audit, including the derived-Overdue refactor, the pure calculations module, and the unit tests |
| **GitHub** (via Muse's GitHub connector) | Hosted the public repository; Muse verified access and pushed the final snapshot |
| **Vercel** (free tier) | Deployment target connected to this repository |
| **The engineer (Isaac)** | All decisions: scope and MVP freeze, kanban concept, stack trade-off calls, tool-orchestration design, connector authorisations, prompt screenshots, and final submission. AI output was directed, audited, and in several documented cases rejected or corrected — see §4 |

## 4. AI Engineering Analysis

**What AI did particularly well**
- *Lovable's first-pass speed and UI coherence:* one prompt produced a runnable, good-looking four-page app. Its kanban implementation was the strongest single piece of work in the project — real drag-and-drop *and* a Move menu calling one shared `move()` function, exactly as designed.
- *Muse's auditing and traceability:* reading generated code against a written specification (rather than against vibes) produced a precise, evidence-cited defect list, and every correction that followed traces back to a numbered audit finding.
- *Cross-tool testing:* the unit tests one tool wrote caught a floating-point defect (`110.00000000000001%`) in code the same pipeline had generated — the clearest concrete value the test suite produced.

**Where AI struggled or failed**
- *Specification drift:* Lovable ignored the specified framework (Next.js), invented a project name ("Pennywise Budget") that appeared in no prompt, and shipped placeholder metadata (`author: Lovable`).
- *Surface over substrate:* every headline feature was present in pass 1, while the engineering underneath was missing — Overdue stored instead of derived, no bill CRUD, totals computed inline with two pages disagreeing about "this month" (one all-time, one hard-coded to `"2026-12"`), silent form-validation failures, and a single test that only checked the router.
- *Tool limits arrived mid-task:* Lovable's free-tier credits ran out after two passes, refusing a one-line fix; separately, `npm install` failed on the generated project while `bun install` (matching its generated lockfile) worked immediately.

**Trade-offs and challenges**
Accepting the as-built TanStack stack vs. rewriting on Next.js; spending scarce Lovable credits on one comprehensive correction prompt instead of many small ones (which made the prompt long, but conserved the resource that turned out to be finite); keeping the human in control of irreversible steps (connector authorisations, repository selection) while automating everything between them.

**Prompting strategies that worked — and didn't**
- *Worked:* deriving prompts from written requirements (the build prompt was a compressed specification, not an improvisation); one correction prompt whose items were numbered audit findings with exact acceptance criteria (file names, function signatures, thresholds); context files (`CLAUDE.md`, `architecture.md`) written *before* generating code, so the rules existed before they needed enforcing.
- *Didn't:* assuming a tool will honour a stack named in a prompt — Lovable followed its own default regardless. Naming a technology is not a constraint unless the workflow verifies it afterwards. Verification, not phrasing, is what caught it.

## 5. Engineering Reflection

**How I would have approached this without AI:** I would have written a smaller app by hand — probably a single-page React app with the kanban board as the only polished feature — and spent most of the time on plumbing (project setup, routing, styling) rather than on requirements, design, and testing. The documentation would have been thinner and written at the end, from memory.

**What AI helped me accomplish more effectively:** Breadth and speed. A four-page application with a tested logic layer, a complete six-stage SDLC record, and an audit trail of its own construction in roughly two hours. The biggest gain was not code generation itself but the *division of labour*: one tool generating, another evaluating, and me deciding — which is much closer to how engineering teams actually work than "one prompt, one app."

**What AI made more difficult or potentially worse:** Generated code arrives confident and complete-looking, which makes shallow verification tempting — pass 1 *demoed* perfectly while violating the data model, the month semantics, and the validation requirements. AI also added weight I did not ask for (~90 dependencies, an SSR shell, third-party error telemetry in a "no data leaves the browser" app). And free-tier limits are a genuine project risk: the build tool stopped accepting instructions mid-project, and only the fact that the source had already been downloaded and built locally made that a footnote instead of a failure.

**What I learned about engineering software with AI:** The engineer's job shifts from writing code to *specifying, verifying, and deciding*. The artefacts that mattered most were written before any code existed — requirements with acceptance criteria, a data-model decision (derived Overdue), and context files for the agents. Every AI failure in this project was caught by one of three things: a written spec to compare against, an audit that actually read the code, or a test. None was caught by re-prompting harder. AI made the building fast; engineering judgement is what made the result correct.

## 6. Supporting Documentation and Context Files

All files below are in this repository and were used to guide the AI tools:

- [`architecture.md`](architecture.md) — as-built system architecture, layers, and the invariants AI tools must preserve
- [`security.md`](security.md) — security considerations: threat model, mitigations, and accepted risks of the localStorage design
- [`CLAUDE.md`](CLAUDE.md) — standing instructions and context given to AI coding agents on this project
- [`docs/01-planning.md`](docs/01-planning.md) — Stage 1: purpose, scope, constraints, risks, orchestration plan
- [`docs/02-requirements.md`](docs/02-requirements.md) — Stage 2: personas, user stories, functional & non-functional requirements
- [`docs/03-design.md`](docs/03-design.md) — Stage 3: system and UI design, data model, design decisions
- [`docs/04-implementation.md`](docs/04-implementation.md) — Stage 4: how the implementation evolved across three AI passes
- [`docs/05-testing.md`](docs/05-testing.md) — Stage 5: testing strategy, verbatim results, the bug found and fixed, manual checklist
- [`docs/06-documentation.md`](docs/06-documentation.md) — Stage 6: documentation inventory and principles
- [`docs/ai-workflow/PROMPT_LOG.md`](docs/ai-workflow/PROMPT_LOG.md) — every AI prompt used, in order, with outcomes
- [`docs/ai-workflow/ITERATIONS.md`](docs/ai-workflow/ITERATIONS.md) — AI mistakes, corrections, and rejected suggestions
- [`docs/ai-workflow/LOVABLE_AUDIT.md`](docs/ai-workflow/LOVABLE_AUDIT.md) — file-by-file audit of the first AI-generated implementation
- [`docs/ai-workflow/CORRECTION_VERIFY.md`](docs/ai-workflow/CORRECTION_VERIFY.md) — verification that the correction pass landed
- [`screenshots/`](screenshots/) — screenshots of all AI prompts, the finished application, and development steps (see `screenshots/README.md` for the index and naming convention)

## Running locally

```bash
bun install   # this project uses Bun (bun.lock); npm install is known to fail on the Vitest peer set
bun run dev
bun run test  # Vitest — 10 tests
```

## Screenshots

See the [`/screenshots`](screenshots/) folder: `prompts/` (all AI prompts and interactions, P-01…P-08, matching the prompt log), `app/` (the finished application), and `development/` (intermediate steps, including the Lovable first pass).
