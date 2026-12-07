# Stage 1 — Project Planning

**Project:** Personal Budget
**Course:** ITIS 5010 — AI-Assisted Software Engineering
**Instructor:** Professor Fabio Nolasco
**Student:** Isaac Mylabathula (imylabat)
**Due date:** December 6, 2026
**Repository:** https://github.com/imylabat/personal-budget
**Planned deployment:** Vercel (free tier, connected to GitHub: vercel.com/imylabat)

## 1. Purpose

Personal Budget is a single-user web application that helps a user answer three
questions at a glance:

1. How much money came in and went out this month?
2. Am I staying within the limits I set for each spending category?
3. Which bills are planned, due soon, paid, or overdue?

The third question is answered with a kanban-style **Bill Payment Pipeline**,
which is the distinguishing feature of this project: bills are treated as work
items moving through a visible workflow, rather than as rows in a table.

## 2. Scope

### In scope (MVP, approved by the engineer on 2026-12-07)

- Dashboard: total income, total expenses, balance, spending by category (chart)
- Transactions: add / edit / delete income and expenses; filter by category and month
- Category budgets: set a monthly limit per category; progress bars; over-budget warnings
- Bill Payment Pipeline (kanban): columns Planned, Due Soon, Paid, Overdue;
  drag-and-drop **and** button-based movement of cards
- Sample data for December 2026, loaded on first run, so the app is
  immediately understandable and screenshot-ready
- Persistence in browser localStorage (no backend, no account)

### Explicitly out of scope

- User accounts, authentication, multi-user support, sharing
- Bank / Plaid / credit-card connections, real payment processing
- Cloud sync, mobile native apps, notifications, email reminders
- Multi-currency support (USD only), tax or investment advice

Cutting these was a deliberate engineering decision, not an omission: each one
would add cost, security risk, or time with no additional learning value for
the course objectives, and the assignment constrains the project to free
tools and approximately two hours of build time.

## 3. Constraints

| Constraint | Source | Consequence |
|---|---|---|
| Free apps/tools only | Assignment / engineer | Next.js, TypeScript, Tailwind, Vercel free tier, GitHub, localStorage. No paid APIs or databases. |
| Approx. 2 hours build time | Engineer | Strict MVP scope above; no unnecessary complexity or over-enhancement. |
| At least one kanban-style board | Engineer requirement | Bill Payment Pipeline is a core page, not an add-on. |
| Multiple AI tools must be used | Assignment §1B | Muse + Lovable, with defined, sequential roles (see §5). |
| Public GitHub repo with `/screenshots`, README, context files | Assignment §3 | Repo structure planned in Stage 3 / Stage 6 docs. |
| All 6 SDLC stages documented | Assignment §1C | One doc per stage in `/docs`, plus this plan. |

## 4. Assumptions

- Single user on a single browser/device; localStorage persistence is acceptable
  and data loss on cache-clear is an accepted, documented tradeoff.
- Modern evergreen browser with HTML5 drag-and-drop and localStorage support.
- Sample data is illustrative, not the engineer's real finances.
- Vercel is already connected to the engineer's GitHub account, so pushing to
  `main` is sufficient to deploy.
- Lovable is already connected to the repository and will produce the first
  implementation pass.

## 5. AI Tool Orchestration Plan

Work is **sequential, not simultaneous**, to prevent two agents overwriting
each other's code in the same repository.

| Tool / Model | Role | SDLC stages |
|---|---|---|
| Muse (Muse Spark, Meta) | Planning, requirements, system/UI design, code audit and correction, kanban implementation/refinement, testing, final documentation and reflection | 1, 2, 3, 4 (second pass), 5, 6 |
| Lovable | First-pass UI scaffold and initial implementation from a single, tightly scoped prompt written by the engineer with Muse | 4 (first pass) |
| Engineer (Isaac) | All decisions, prompt approval, screenshots of all prompts, Lovable run, Vercel verification, final submission | All |

This division was chosen deliberately: Lovable is fast at producing a visually
coherent first UI, while a conversational coding agent is better suited to
auditing that output, enforcing the specification, writing tests, and
producing traceable documentation. See `docs/ai-workflow/PROMPT_LOG.md` and
`docs/ai-workflow/ITERATIONS.md`.

## 6. Risks and Mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Lovable generates a different stack than specified (e.g. Vite instead of Next.js) | Medium | Audit first pass against `architecture.md`; either accept and document the tradeoff, or correct it. Never silently accept a spec deviation. |
| Two AI tools overwrite each other in the repo | Medium | Sequential workflow (§5); Muse does not push code until Lovable's pass is committed. |
| Scope creep / over-enhancement eats the 2-hour budget | High | MVP list in §2 is frozen; new ideas go to a "Future Work" section, not the build. |
| localStorage data model changes break saved data | Low | Versioned storage key (`personal-budget:v1`) and a data layer that owns all reads/writes. |
| Prompt screenshots missed for a step | Medium | `PROMPT_LOG.md` is updated in the same step as every prompt; screenshots are named to match log entries. |

## 7. Timeline (approx. 2 hours)

| Time | Work |
|---|---|
| 0:00–0:15 | Stage 1 Planning + Stage 2 Requirements |
| 0:15–0:30 | Stage 3 Design + context files (`architecture.md`, `security.md`, `CLAUDE.md`) |
| 0:30–0:50 | Lovable first pass (engineer) |
| 0:50–1:40 | Muse audit, fixes, kanban refinement, sample data |
| 1:40–1:50 | Stage 5 Testing (automated + manual) |
| 1:50–2:00 | Stage 6 Documentation, screenshots, deploy verification |

## 8. Definition of Done

- [ ] App runs locally and on the Vercel URL with no console errors on main flows
- [ ] All MVP features in §2 work, including drag-and-drop and button move on the kanban board
- [ ] Automated tests pass; manual test checklist completed and recorded
- [ ] `/screenshots` contains prompt, app, and development screenshots, named per the log
- [ ] README contains all six sections required by the assignment
- [ ] `architecture.md`, `security.md`, and `CLAUDE.md` are present and referenced from the README
