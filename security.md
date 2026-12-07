# Security — Personal Budget

## Security posture in one sentence
The most effective security decision in this project was removing the attack
surface: there are no accounts, no passwords, no server, no database, and no
financial credentials, and no user data ever leaves the user's browser.

## What the app handles
- User-entered budgeting data (amounts, categories, notes, bill names) and
  pre-loaded sample data. **No real financial data should be entered for the
  purposes of this course project, and none appears in the repository or
  screenshots.**

## Threats considered and how they are addressed

| Threat | Mitigation |
|---|---|
| Credential theft / account takeover | Not applicable — no accounts or credentials exist to steal. |
| Data breach of stored finances | No server storage exists. Data lives only in the user's own browser localStorage on their own device. |
| Cross-site scripting (XSS) via user-entered notes/bill names | All user text is rendered through React/Next.js JSX, which escapes output by default. `dangerouslySetInnerHTML` is forbidden in this codebase (see `CLAUDE.md`). |
| Corrupted or tampered local data crashing the app | Stored JSON is parsed defensively in `lib/store.ts`; invalid shape falls back to sample data instead of throwing (NFR-5). |
| Malicious dependency | Minimal dependency footprint (framework + test runner only); no paid or obscure packages; lockfile committed. |
| Secrets committed to GitHub | There are no API keys or secrets in this project. Nothing to leak; `.env*` is gitignored as a precaution. |
| Privacy leakage via analytics/tracking | No analytics, trackers, or third-party network calls are included. |

## Accepted risks / limitations (documented, not hidden)
- localStorage is not encrypted and is accessible to any script running on the
  same origin; acceptable for sample/local budgeting data, **not** acceptable
  for real banking data — which is why real financial connections are out of scope.
- Data is lost if the user clears browser storage or switches device/browser.
  This is the explicit tradeoff for zero cost and zero signup friction.
- Anyone with unlocked access to the user's device/browser profile can view
  the data. Device-level security is the user's responsibility.

## If this became a real product
Authentication, encrypted server-side storage, CSRF/rate-limiting, audit
logging, data export/deletion (privacy rights), and a dependency-scanning /
SAST step in CI would all be required before handling real user finances.
Naming this gap is part of the engineering reflection in the README.
