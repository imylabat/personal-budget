# Iterations — AI Mistakes, Corrections, and Rejected Suggestions

Required evidence that the engineer directed and critically evaluated the AI
tools rather than blindly accepting their output. Entries are added as they
happen, in the engineer's own assessment.

## I-01 — Drag-only kanban (Muse suggestion, corrected by engineer decision)
- **What AI first proposed:** a kanban board using drag-and-drop only.
- **Problem:** drag-only is unreliable on trackpads/touch and excludes keyboard users; it is also hard to test automatically.
- **Decision:** cards must support drag-and-drop **and** an on-card move control, both calling the same `moveBill` function. Written into US-10, FR-6, and `CLAUDE.md` rule 7.

## I-02 — Four stored bill statuses (Muse design, corrected in Stage 3)
- **What AI first modelled:** `planned | due-soon | paid | overdue` as four stored statuses.
- **Problem:** permits contradictory states (Paid + Overdue) and bills never become Overdue on their own as time passes.
- **Decision:** store only `planned | due-soon | paid`; derive Overdue from due date. See `docs/03-design.md` §2.

## I-03 — Arithmetic inside components (anticipated AI pattern, pre-empted)
- **Pattern:** AI code generators commonly compute totals inline in dashboard components, duplicating logic across pages and making it untestable.
- **Decision:** all calculations were specified up front as pure functions in `lib/calculations.ts` (`CLAUDE.md` rule 3), so the audit pass has a concrete rule to enforce against generated code.

## I-04 — Lovable first pass audit (completed, see `LOVABLE_AUDIT.md`)
Lovable's first pass was audited file-by-file. Kept: the four-page structure,
the kanban interaction design (dual move paths, one shared `move()`), the seed
data, and the persistence approach. Corrected or rejected:
- **Wrong stack:** TanStack Start/Vite instead of the specified Next.js.
  Accepted as-built after deliberation (see I-06) — not silently.
- **Invented name:** the Lovable project was titled "Pennywise Budget", a name
  in no prompt or spec. The app UI itself correctly said "Personal Budget";
  placeholder metadata (`author: Lovable`, `twitter:site: @Lovable`) was
  cleaned up in the correction pass.
- **Stored Overdue status:** the exact model rejected in I-02, reintroduced by
  Lovable. Corrected in pass 2 (derived status, unit-tested).
- **Missing bill CRUD, silent form validation, no delete confirmations,
  type derived from category, hard-coded "2026-12" in Budgets, all-time totals
  on the Dashboard, no calculation module, and a single token test** that only
  asserted routing. All eight defects were bundled into one correction prompt
  (P-06); verification: `CORRECTION_VERIFY.md`, 7/7 checks passed.

## I-05 — Testing failure and fix (completed, see `docs/05-testing.md`)
The new unit tests caught a real defect in the correction pass's own code:
`budgetProgress(110, 100)` returned `percent: 110.00000000000001` (raw
floating-point), failing the exact-equality test Lovable had written for it.
One AI tool's test caught another AI tool's bug. Muse fixed it locally by
rounding the percentage to two decimals; 10/10 tests then passed, `tsc` was
clean, and the production build succeeded. Also recorded there: `npm install`
failed on this generated project (npm arborist peer-resolution error) while
`bun install` — matching the `bun.lock` Lovable generated — worked first try.

## I-06 — Accepting the "wrong" framework (engineer decision, Muse recommendation)
Rebuilding on Next.js to match the original specification was considered and
rejected: the layered architecture and every functional requirement were met
on TanStack Start, and a rewrite inside the remaining time budget would have
risked a working, tested application. The decision, its rationale, and its
cost (an SSR shell and a heavier dependency set than a client-only app needs)
are documented in `architecture.md` and the README rather than hidden — the
specification was updated to the as-built truth, with the divergence kept on
the record.

## I-08 — Lovable free-tier credits exhausted (tool limit, worked around)
After the build pass and the correction pass, Lovable's free workspace ran
out of credits: a third message (a one-line floating-point rounding fix) was
refused with a billing message. Consequences and response:
- The fix was applied by Muse directly to the source and verified locally
  (10/10 tests) — the GitHub repository is therefore the canonical final
  version; the Lovable-hosted copy differs by that one line.
- Publishing the existing Lovable project still worked, so a live URL exists.
- Lesson recorded for the README reflection: a free-tier AI tool's credit
  ceiling is a real project constraint that arrives without warning mid-task;
  keeping the source downloadable and buildable outside the tool (which the
  audit/download steps had already done) is what made the project immune to it.

## I-07 — Autonomous orchestration change (engineer suggestion, adopted)
The original plan had the engineer paste the Lovable prompt manually. The
engineer proposed connecting Muse directly to Lovable and GitHub instead.
Adopted: Muse created the Lovable project, sent both prompts, read the code
back, and pushed the final repository itself. This removed the human
copy-paste bottleneck, kept every prompt in one auditable log, and is itself
documented as an orchestration experiment in the README.
