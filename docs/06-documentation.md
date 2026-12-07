# Stage 6 — Documentation

**Project:** Personal Budget | **Course:** ITIS 5010 | **Instructor:** Prof. Fabio Nolasco

## What was produced
Documentation was treated as a deliverable throughout the project, not as a
final step:

| Document | Purpose |
|---|---|
| `README.md` (repo root) | The graded summary: overview, architecture, AI tools, AI engineering analysis, engineering reflection, and links to all supporting docs. Contains all six sections the assignment requires. |
| `docs/01-planning.md` | Purpose, frozen scope, constraints, risks, tool orchestration plan, timeline, definition of done. |
| `docs/02-requirements.md` | Personas, user stories with acceptance criteria, functional and non-functional requirements. |
| `docs/03-design.md` | System and UI design, data model, and the design decisions/tradeoffs table. |
| `docs/04-implementation.md` | How the build actually evolved across three AI passes, including the stack decision. |
| `docs/05-testing.md` | Testing strategy, automated + manual results, the failure found and fixed. |
| `docs/ai-workflow/PROMPT_LOG.md` | Every prompt used, in order, with purpose and outcome; screenshot file names match `/screenshots/prompts/`. |
| `docs/ai-workflow/ITERATIONS.md` | AI mistakes, corrections, and rejected suggestions. |
| `docs/ai-workflow/LOVABLE_AUDIT.md` | Muse's file-by-file audit of Lovable's first pass against the specification. |
| `docs/ai-workflow/CORRECTION_VERIFY.md` | Verification that the correction pass actually landed, check by check. |
| `architecture.md` | As-built architecture and the invariants AI tools must preserve. |
| `security.md` | Threat model, mitigations, and accepted risks. |
| `CLAUDE.md` | Standing instructions given to AI coding agents on this project. |
| `screenshots/README.md` | Index of the prompt, app, and development screenshots and their naming convention. |

## Documentation principles applied
- **As-built over as-planned.** Where reality diverged from the plan (the
  TanStack stack, the project name in Lovable's metadata), the documentation
  was updated to describe what actually shipped, with the divergence itself
  analysed rather than edited away.
- **Evidence over assertion.** Claims in these docs point at files, test
  output, or audit findings. Test results are quoted verbatim, including the
  failing run.
- **Failures are documented, not hidden.** The audit, the floating-point bug,
  and the npm/Bun tooling problem are all part of the record, because the
  assignment grades critical evaluation of AI, and a spotless record would
  not be credible evidence of it.

## How a reader should navigate this repository
Start with the README for the whole story in one page. Follow its links into
`/docs` for the stage-by-stage record, and into `/docs/ai-workflow` for the
raw evidence of how the AI tools were directed, audited, and corrected.
Screenshots in `/screenshots` are named to match the prompt log entries
(P-01…P-08) and the app pages they show.
