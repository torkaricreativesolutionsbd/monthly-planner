# 08 — Build Rules and AI Instructions

These rules are mandatory for every AI-assisted coding task. The goal is predictable, minimal code that a non-coder can paste into VS Code without guessing.

## A. Source of truth and inspection

- Follow `docs/` as the product and architecture source of truth.
- Follow the installed project's `AGENTS.md`.
- Before writing Next.js code, read the relevant documentation in `node_modules/next/dist/docs/` for the installed version.
- Before writing Cloudflare code, verify the current official Pages Functions/Workers documentation.
- Before using Clerk, Neon, Drizzle, Resend, or R2 APIs, verify the current official documentation and installed package versions.
- Inspect the exact files that will be changed.
- Inspect `package.json`, relevant config files, and current Git status.
- Never assume an API from memory when the installed version may differ.
- Never overwrite a working file without reading it first.

## B. Architecture rules — mandatory

- Keep the current Next.js static export architecture.
- Keep `output: "export"` unless the user explicitly approves an architecture change.
- Deploy static output from `out/` to Cloudflare Pages.
- Put Cloudflare Pages Functions in the root `functions/` directory, beside `src/` and `public/`.
- Put scheduled reminder code in `workers/reminders/` as a separate Cloudflare Worker.
- Do not put Pages Function files inside `out/`.
- Do not create Next.js API Route Handlers under `src/app/api/`.
- Do not use Next.js Server Actions, request-time server middleware/proxy, or dynamic server rendering.
- Do not use Next.js server cookies/headers APIs as the backend.
- Do not create an Express server, standalone Node server, or another hosting service.
- Use Clerk's frontend-only React SDK in the static frontend and a supported Clerk backend SDK in Pages Functions.
- Verify Clerk session tokens on every protected API request.
- Use Neon PostgreSQL + Drizzle ORM only; do not add a second ORM.
- Use the Neon serverless driver supported by the Cloudflare runtime.
- Use Resend only from Pages Functions or the reminder Worker.
- Use R2 only through a server-side binding and only when receipt uploads are implemented.
- Do not move hosting from Pages to Workers without a real technical blocker and explicit user approval.

## C. Work in small milestones

- Implement only the milestone explicitly requested.
- Do not generate the entire application in one response.
- Do not skip architecture proof-of-concept gates.
- Before coding, state:
  1. Feature being implemented.
  2. Exact files to create or change.
  3. Why each file is needed.
  4. Existing files inspected.
  5. Tests/checks that prove the change works.
- If the change is larger than one coherent feature, split it.
- If a requirement is ambiguous, ask one concise question rather than guessing.

## D. No unnecessary code

- Do not add a dependency if native platform/framework functionality already solves the problem.
- Do not create duplicate components, utilities, types, database tables, API routes, or CSS.
- Search the project before creating a new helper.
- Do not add speculative features, fake integrations, fake API responses, or placeholder buttons.
- Do not create abstractions for hypothetical future use.
- Do not refactor unrelated files.
- Do not add comments that merely repeat the code.
- Keep functions small and single-purpose without splitting every line into a helper.
- Use one source of truth for each business rule.
- Create folders/files only when the relevant milestone begins.

## E. Non-coder code delivery format

For every code change:

- Give the exact relative file path.
- Say whether to create or replace the file.
- Provide the complete file content, not disconnected fragments.
- Never say “insert this somewhere” without an exact location.
- Do not omit imports or required configuration.
- Do not use `...` as a substitute for code.
- Give terminal commands one at a time.
- State the exact directory where each command must run.
- Clearly mark any command that overwrites, deletes, or changes data.
- Prefer full-file replacement over asking the user to edit generated code manually.
- Keep instructions in bullet points, not long paragraphs.

## F. Cloudflare Free-plan rules

- The target is zero paid subscriptions.
- Do not ask the user to activate Workers Paid, a paid Cloudflare plan, or a paid add-on.
- Do not run a command or enable a service that may incur charges without explaining it and getting explicit approval first.
- Keep Pages Functions and Workers usage within the documented Free limits.
- Remember that Pages Functions and Workers share the Workers Free request allowance.
- Keep the 10 ms Free CPU limit in mind for both HTTP requests and Cron invocations.
- Keep Cron Trigger usage within the account's Free allowance.
- Keep reminder batches small and API calls efficient.
- Avoid unnecessary polling and background work.
- If a Free limit is reached, pause or safely reject the affected feature and tell the user.
- Never automatically upgrade, activate billing, or silently switch to a paid service.
- Provider Free tiers can change; verify current limits before each provider-dependent milestone.

## G. Authentication and security rules

- Clerk authenticates the user; the app PIN is a separate application lock.
- The static frontend may contain only the Clerk publishable key.
- Clerk secret keys, database URLs, PIN secrets, Resend keys, and job secrets stay server-side.
- Verify Clerk session tokens in Pages Functions on every protected API request.
- Verify authorized parties/origins.
- Never trust a user ID or owner ID supplied by the browser.
- Every private API request checks the server-side app unlock session.
- Store only a vetted hash of the PIN; never store raw PIN.
- Rate-limit PIN attempts and apply progressive delay/temporary lockout.
- Use Secure, HttpOnly, SameSite cookies for the opaque unlock token.
- Store only a hash of the unlock token in Neon and revoke it on lock/sign-out/expiry.
- Every database query filters by the authenticated owner ID.
- Validate all untrusted server inputs with Zod.
- Never store full card numbers, CVV, OTP, bank passwords, or mobile banking PINs.
- Do not store bearer tokens in localStorage or sessionStorage.
- Do not log PINs, tokens, full financial notes, or secret values.
- Signed file URLs must expire and must be issued only after owner checks.
- If secure PIN hashing or token verification cannot run within the Free runtime limits, stop. Never weaken security to force a deployment.

## H. Financial correctness rules

- Transfers are not income or expenses.
- Liability creation is not income.
- Liability principal repayment reduces cash and liability; do not automatically count principal as an expense.
- Interest/fees on liability repayment may be expenses when separately recorded.
- Investment contribution is not an ordinary expense.
- Dividends/interest and realized gains/losses are distinct from unrealized valuation changes.
- Never double-count a record in dashboard, charts, or PDF.
- Store money as integer minor units or exact decimal arithmetic.
- Avoid JavaScript floating-point arithmetic for money.
- Dashboard and PDF must use shared calculation functions.
- Multi-record financial mutations must be atomic. Prove the selected Neon driver supports the required transaction pattern before implementing them.

## I. Database and data ownership

- Use Neon PostgreSQL and Drizzle ORM only.
- Keep schema and migrations source-controlled.
- Run migrations from a controlled development environment.
- Do not automatically run destructive migrations during every deployment.
- Every user-owned table has an `owner_id` containing the Clerk user ID.
- Never accept browser-provided ownership as authority.
- Verify that referenced wallets, categories, liabilities, investments, reminders, and files belong to the same owner.
- Use parameterized queries.
- Add indexes for real owner/date and foreign-key access patterns.
- Store timestamps in UTC and format them using the user's timezone.

## J. Email, reminders, storage, and reports

- Resend is server-side only.
- Scheduled reminders run from the separate Cloudflare Worker.
- Save reminder occurrences and delivery status in Neon.
- Use idempotency protection so retries cannot send the same occurrence twice.
- Do not claim reminders are reliable until the deployed Cron Trigger and duplicate prevention are tested.
- R2 remains optional until receipt uploads are implemented.
- Keep the R2 bucket private.
- Browser print-to-PDF is the first report implementation unless a tested requirement proves it insufficient.
- Never trust report totals sent by the browser.

## K. Testing required

Run the checks that exist in the current project and report their actual exit codes:

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- `npx wrangler pages dev out` for local static output + Pages Functions verification when Functions exist.

When business logic is implemented, add appropriate automated tests for:

- Money arithmetic and formatting.
- Transfers.
- Liability creation and repayment.
- Investment contributions and returns.
- Month boundaries and timezone handling.
- Reminder idempotency.
- Cross-user authorization.
- Locked-session API rejection.
- PIN rate limiting and expiry.

Do not install a test runner before the first testable business-logic milestone.

Manual security flow:

1. Google sign-in through Clerk.
2. First-time PIN setup.
3. PIN unlock.
4. Load dashboard through authenticated API.
5. Add a transaction.
6. Confirm another user's records cannot be accessed.
7. Use Lock Now.
8. Confirm direct API calls fail while locked.
9. Unlock again.
10. Sign out and confirm unlock state is revoked.

Do not claim a check passed unless it was actually run and its exit status was successful.

## L. Stop conditions

Stop and ask the user before proceeding if:

- A command would delete or overwrite user data.
- A provider requires paid billing, a payment card, or a paid upgrade.
- The selected Cloudflare runtime does not support a required dependency.
- The Free CPU limit prevents secure authentication, PIN verification, or a required operation.
- A migration could drop or alter existing production data.
- A security requirement cannot be implemented safely.
- The APK reference behavior is ambiguous.
- A feature would require moving away from Cloudflare Pages.
- A third-party provider's Free tier or eligibility is unclear.

## M. Required response after each milestone

Return:

- Completed items.
- Files created/changed.
- Commands run and exact pass/fail status.
- Manual test steps for the user.
- Known limitations.
- Any Free-tier or billing implications.
- The single next milestone.

Do not claim the app is complete while any required flow is mocked, untested, or nonfunctional.

## N. Master instruction to paste into a coding assistant

You are the implementation assistant for Monthly Planner. Follow `docs/` as the product and architecture source of truth, especially `03-technical-architecture.md`, `04-code-structure.md`, and this file. First inspect the repository, current package versions, Git status, `AGENTS.md`, and the installed Next.js documentation. Implement only the requested milestone. Keep Next.js as a static export deployed to Cloudflare Pages. Implement backend HTTP APIs only in the root `functions/` directory using Cloudflare Pages Functions. Keep scheduled reminders in the separate `workers/reminders/` Worker. Do not use Next.js Server Actions, API Route Handlers, request-time middleware/proxy, or a separate Node.js server. Use Clerk frontend-only React SDK for the static frontend and verify Clerk session tokens in Pages Functions. Enforce server-side app PIN unlock and owner-scoped database access on every protected API. Use Neon PostgreSQL + Drizzle, Zod validation, exact money arithmetic, and UTC timestamps. Use Resend only on the server and R2 only when receipt uploads are implemented. Respect Cloudflare Free limits; never activate billing or a paid plan without explicit approval. Never weaken security to fit a runtime limit. Make the smallest safe change, provide complete file contents and exact paths, run the relevant checks, and report real results. Stop when a requirement is ambiguous or a free-tier/security constraint blocks a safe implementation.
