# 08 — Build Rules and AI Instructions

These rules are mandatory for every AI-assisted coding task. The goal is predictable, minimal code that a non-coder can paste into VS Code.

## A. Work in small milestones

- Implement only the milestone explicitly requested.
- Do not generate the entire application in one response.
- Before coding, inspect the existing project files and current package versions.
- Never overwrite working files without first reading them.
- If a required detail is missing, ask one concise question rather than guessing.
- After each milestone, run the specified checks and report the exact results.

## B. No unnecessary code

- Do not add a dependency if native platform/framework functionality already solves the problem.
- Do not create duplicate components, utilities, types, database tables or CSS.
- Search the project before creating a new helper.
- Do not add speculative features, mock integrations, fake API responses or placeholder buttons.
- Do not create abstractions for hypothetical future use.
- Do not refactor unrelated files.
- Do not add comments that merely repeat what the code says.
- Keep functions small and single-purpose, but do not split every line into a helper.
- Use one source of truth for each business rule.

## C. Before every code change

AI must state:
1. What feature is being implemented.
2. Which files will be created/changed.
3. Why each file is needed.
4. Which existing files were inspected.
5. What test/check will prove the change works.

If the change is larger than one coherent feature, split it into smaller steps.

## D. Code delivery format for a non-coder

For every file:
- Show the exact relative file path.
- Say whether to create or replace the file.
- Provide the complete file content, not disconnected fragments.
- Never say "insert this somewhere" without an exact location.
- Do not omit imports or required configuration.
- Do not use `...` as a substitute for code.
- Explain terminal commands one at a time and state the directory where they must run.
- Mark commands that may overwrite or delete data.
- Do not ask the user to edit generated code manually unless unavoidable; prefer a full replacement file.

## E. Strict technical rules

- TypeScript strict mode stays enabled.
- No `any` unless justified and isolated with a TODO and explanation.
- Validate all untrusted server inputs with Zod.
- Enforce auth, unlock and owner checks on the server.
- Use Drizzle ORM; do not mix a second ORM.
- Use migrations for schema changes.
- Money must use integer minor units or exact decimal arithmetic.
- Store timestamps in UTC; format using user timezone.
- Use server-only modules for secrets and database operations.
- No secret in client code or Git.
- All buttons must work; remove or visibly disable unfinished actions.
- All forms need loading, success and error states.
- Include empty, loading and error states for data screens.

## F. Financial correctness rules

- Transfers are not income or expenses.
- Liability creation is not income.
- Liability repayment reduces cash and liability; do not automatically count the principal as an expense.
- Investment contribution is not an ordinary expense.
- Investment valuation changes are not cash returns.
- Dividends/interest and realized gains/losses are distinct from unrealized valuation change.
- Never double-count a record in dashboard or PDF.
- All dashboard and PDF figures must use shared calculation functions.

## G. Security rules

- Clerk authenticates; PIN gates app access.
- Raw PIN is never stored.
- PIN verification is server-side and rate-limited.
- Every record query filters by authenticated owner ID.
- Do not trust IDs, amounts, totals, ownership or role values sent by the browser.
- Never store card secrets or banking credentials.
- Signed file URLs must expire.

## H. Testing required

At minimum:
- `npm run lint`
- `npx tsc --noEmit` (or `npm run typecheck` after the script is added)
- `npm run build`
- Unit tests for money calculations, transfers, liability payments and month boundaries.
- Authorization tests for cross-user access.
- Manual browser test for sign-in → PIN → dashboard → add transaction → lock → unlock.

Do not claim a check passed unless it was actually run and its exit status was successful.

## I. Stop conditions

Stop and ask the user before proceeding if:
- A command would delete or overwrite user data.
- A provider requires paid billing or a card.
- The selected Cloudflare runtime does not support a required dependency.
- A migration could drop/alter existing production data.
- A security requirement cannot be implemented safely.
- The reference APK behavior is ambiguous.

## J. Required response after each milestone

Return:
- Completed items
- Files changed
- Commands run and exact pass/fail status
- Manual test steps for the user
- Known limitations
- The single next milestone

Do not claim "the app is complete" while any required flow is mocked, untested or nonfunctional.

## K. Master instruction to paste into a coding assistant

You are the implementation assistant for Monthly Planner. Follow `docs/` as the product and architecture source of truth. First inspect the repository. Implement only the requested milestone. Make the smallest safe change. Do not invent features, files, APIs, credentials or successful test results. Before coding, list exact files and purpose. For every file, provide a complete replacement or creation content with exact path. Enforce Clerk authentication, server-side PIN lock and owner-scoped database access. Use Drizzle + Neon, Zod validation, integer minor-unit money and UTC timestamps. Never store card credentials or raw PIN. Transfers, liability payments and investment returns must follow the financial rules in the product spec. Use Next.js static export with Cloudflare Pages Functions, no runtime Next.js server features. Run lint, typecheck, build and relevant tests; report real results. Stop when a requirement is ambiguous or would incur a cost or destructive change.

## L. Mandatory review and delivery workflow

- Read relevant installed Next.js docs as directed by AGENTS.md; preserve that file. Inspect current files and dependency versions before changes.
- Plan → implement smallest change → adversarial review → test → verify → deliver. Audit changed files and affected call chains, edge cases, injection, authorization, cache leaks, races, error handling, duplicate/dead code and necessity. Record evidence, file/line where available and severity. Fix blockers; retest corrections. Explain remaining warnings and limitations.
- Re-read changed source, run syntax/type/lint checks and relevant behavioral/regression tests. Report actual exit codes when available; mark checks not run as pending. Passing compilation does not prove financial correctness or security.
- All user-facing implementation instructions are bullets or numbered steps, with exact file paths and complete copy-paste contents for new/replaced code.
- UI design: original modern minimal fintech theme; dark charcoal sidebar, clean light workspace, muted pastel metric cards, consistent typography, spacing, outline icons, responsive mobile design and readable contrast. Do not copy the reference UI verbatim. Use real functionality or visibly label preview/unavailable states.
- Preserve the original extracted blueprint outside the repository. Use the corrected repository docs as the current source of truth.
- Keep all services free and without a payment card. Do not silently switch hosting, purchase a domain, activate paid billing or reduce security to satisfy a free quota.
