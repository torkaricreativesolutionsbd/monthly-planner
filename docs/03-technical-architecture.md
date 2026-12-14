# 03 — Technical Architecture

## 1. Architecture decision

**Chosen architecture: Next.js static export on Cloudflare Pages + Cloudflare Pages Functions for the API + one separate Cloudflare Worker for scheduled reminders.**

This decision preserves the existing project and the user's requirement to host the website on Cloudflare Pages with GitHub.

```text
Browser
  ├── Static Next.js application (Cloudflare Pages / out/)
  └── Same-origin API requests (/api/*)
          ↓
      Cloudflare Pages Functions (/functions/api/*)
          ├── Clerk session verification
          ├── App PIN unlock verification
          ├── Zod validation
          ├── Drizzle ORM
          ├── Neon PostgreSQL
          ├── Resend (when email is required)
          └── Cloudflare R2 (when file uploads are implemented)

Separate Cloudflare Worker
  └── Cron Trigger
        ├── Find due reminder occurrences in Neon
        ├── Prevent duplicate delivery
        └── Send reminder email through Resend
```

### Non-negotiable architecture boundaries

- Keep Next.js `output: "export"` and deploy the generated `out/` directory to Cloudflare Pages.
- Keep the root-level `functions/` directory beside `src/`, `public/`, and `out/`.
- Cloudflare Pages Functions are the backend API runtime.
- The separate reminder Worker is only for scheduled jobs.
- Do not add a separate Node.js server, Express server, or another hosting provider.
- Do not move the project to Cloudflare Workers full-stack hosting unless a required feature cannot be implemented safely on Pages and the user approves the migration.
- Cloudflare's current documentation recommends Workers for new full-stack applications. Pages Functions remain the deliberate choice here because this project already uses a static Next.js export and the user explicitly selected Pages. Reassess only if a real compatibility blocker appears.

## 2. Static Next.js rules

The Next.js application is a static frontend, not a Next.js server runtime.

- Build command: `npx next build`.
- Static output directory: `out`.
- Cloudflare Pages build output directory: `out`.
- Root `functions/` directory is not placed inside `out/`.
- Public pages and application shells may be generated at build time.
- User-specific financial data must be fetched from authenticated API endpoints after the user signs in and unlocks the app.
- Never put private user data, API secrets, database credentials, or PIN information into generated HTML or browser bundles.
- Use static route pages for the UI. Avoid user-specific dynamic Next.js route segments unless static export requirements are explicitly satisfied.
- Use browser-side navigation and API calls for authenticated application data.

### Features not used in the Next.js runtime

Because `output: "export"` is retained, do not implement backend logic using:

- Next.js Server Actions.
- Next.js Route Handlers under `src/app/api`.
- Next.js server middleware or proxy for authentication.
- Request-time `cookies()` or `headers()` from Next.js server APIs.
- Dynamic server rendering or request-dependent server components.
- Next.js server-only database, email, or R2 clients.

Implement server endpoints only as Cloudflare Pages Functions under the root `functions/` directory.

## 3. Technology stack

| Concern | Choice | Boundary |
|---|---|---|
| Frontend | Next.js App Router + TypeScript | Static export only |
| UI styling | Tailwind CSS + existing custom CSS | Reuse existing design tokens |
| Hosting | Cloudflare Pages | GitHub-connected deployment |
| API/backend | Cloudflare Pages Functions | Root `functions/` directory |
| Scheduled work | Separate Cloudflare Worker + Cron Trigger | `workers/reminders/` |
| Database | Neon PostgreSQL | Never connect from the browser |
| ORM | Drizzle ORM | One ORM only |
| Database driver | Neon serverless HTTP driver initially | Verify atomic transaction needs before financial mutations |
| Authentication UI | Clerk frontend-only React SDK | Publishable key only in browser |
| API authentication | Clerk backend SDK | Verify every protected API request |
| Validation | Zod | Always validate untrusted input on the server |
| Email | Resend | Server/Worker only |
| File storage | Cloudflare R2 | Private bucket and owner-checked access |
| PDF | Browser print-to-PDF initially | Use server-authorized report data |
| Tests | Add a test runner only when the first testable business-logic milestone begins | No speculative dependency |

## 4. Cloudflare Pages Functions API

### Routing

- Cloudflare Pages maps files in the root `functions/` directory to URL routes.
- Example: `functions/api/health.ts` serves `/api/health`.
- Example: `functions/api/transactions/[id].ts` serves a transaction-specific API route.
- Shared helpers belong in `functions/_shared/`.
- Underscore-prefixed shared folders/files must not accidentally become public routes.
- Use Pages Function handlers such as `onRequestGet`, `onRequestPost`, `onRequestPut`, and `onRequestDelete` where appropriate.
- Use the Pages Function `context.env` bindings for runtime variables, secrets, and R2 bindings.
- Do not assume Node.js APIs are available. Prefer Web Platform APIs and verify any Node compatibility requirement against the configured Cloudflare runtime.

### API request flow

Every private API request must follow this order:

1. Read the Clerk session token from the Authorization Bearer header.
2. Verify the token using the supported Clerk backend SDK.
3. Verify the expected application origin/authorized party.
4. Resolve the Clerk user ID from the verified token; never accept it from the request body as authority.
5. Verify the app PIN unlock session, except for explicitly permitted setup, verify, lock, and sign-out operations.
6. Validate path parameters, query parameters, and request body with Zod.
7. Verify ownership of every referenced wallet, category, liability, investment, transaction, reminder, or file.
8. Execute the smallest required database operation.
9. Return only the fields the frontend needs.
10. Return a safe error response without stack traces, secrets, or sensitive financial data.

### API response rules

- Use consistent JSON response shapes.
- Use appropriate HTTP status codes.
- Do not return database errors directly.
- Do not log PINs, session tokens, authorization headers, full financial notes, or secret values.
- Do not expose internal SQL or stack traces to the browser.
- Add request IDs to server logs when useful.

## 5. Clerk authentication and app PIN

### Clerk authentication

- Clerk is the identity provider and handles Google sign-in.
- Use Clerk's frontend-only React SDK for the static frontend.
- Use Clerk's backend SDK in Pages Functions to verify session tokens.
- Send the session token to the API using an Authorization Bearer header.
- Prefer Clerk's documented request-authentication helper where compatible with the Pages runtime.
- Configure and verify authorized parties/origins.
- The Clerk publishable key may be exposed to the browser.
- Clerk secret keys must remain in server-side encrypted secrets.
- Do not use Next.js Clerk middleware in this static-export architecture.

### App PIN

- Clerk login and the app PIN are separate security gates.
- Start with a six-digit numeric PIN and confirmation during setup.
- Never store the raw PIN in the database, cookies, logs, analytics, URLs, localStorage, or sessionStorage.
- Hash the PIN on the server with a vetted password-hashing implementation and a per-user salt.
- Rate-limit failed attempts and apply progressive delays/temporary lockout.
- PIN reset requires fresh Clerk re-authentication.
- After successful verification, issue a short-lived, opaque unlock token in a Secure, HttpOnly, SameSite cookie.
- Store only a hash of the unlock token, its expiry, and its Clerk owner ID in Neon.
- Every protected API request must check both the Clerk session and the server-side unlock session.
- “Lock now” must revoke the server-side unlock record and clear the cookie.
- Clear/revoke unlock state on sign-out, account switch, and expiry.

### Free-runtime security gate

- Cloudflare Workers Free has a 10 ms CPU limit per HTTP request and per Cron invocation.
- Before shipping PIN setup or verification, benchmark the selected password-hashing implementation in the actual Pages Functions runtime.
- Also benchmark Clerk token verification, including cold and warm verification paths.
- Never lower the password-hashing work factor, remove rate limiting, skip token verification, or weaken cookie settings just to fit the free CPU limit.
- If a secure implementation cannot run within the selected free runtime limits, stop and ask the user before proposing another architecture or a paid plan.

## 6. Database and financial correctness

### Database access

- Use Neon PostgreSQL and Drizzle ORM.
- Use `@neondatabase/serverless` with Drizzle's Neon HTTP driver for ordinary request-scoped queries.
- Do not connect to Neon directly from browser code.
- Do not expose `DATABASE_URL` to any `NEXT_PUBLIC_*` variable.
- Use parameterized Drizzle queries; never concatenate user input into SQL.
- Keep schema definitions and migrations source-controlled.
- Run migrations from a controlled development environment; do not automatically run destructive migrations during every Pages deployment.
- Before implementing a multi-record financial operation, prove that the selected Neon driver supports the required atomic transaction pattern in Cloudflare. Use a compatible Neon WebSocket driver or a single atomic SQL operation if needed. Never split a financial operation into unprotected partial writes.

### Data ownership

- Every user-owned table includes an `owner_id` containing the authenticated Clerk user ID.
- Every query and mutation must scope records to the authenticated owner.
- Never trust `owner_id`, role, amount, totals, or ownership sent by the browser.
- Verify that every referenced related record belongs to the same owner.
- Changing a record ID in a URL must never allow access to another user's data.

### Money rules

- Store money as integer minor units (for BDT, poisha) or exact PostgreSQL `numeric`; select one documented convention before schema implementation.
- Store ISO 4217 currency codes.
- Avoid JavaScript floating-point arithmetic for money.
- Transfers are not income or expenses.
- Liability creation is not income.
- Liability principal repayment reduces cash and liability; it is not automatically an expense.
- Investment contributions are not ordinary expenses.
- Dividends/interest, realized gains/losses, and unrealized valuation changes are separate concepts.
- Use shared pure calculation functions for dashboard and reports.
- Never double-count a transaction in a dashboard, chart, or PDF.

## 7. Reminders and email

- Store reminder definitions and individual reminder occurrences in Neon.
- Store due time in UTC and retain the user's timezone for local-time calculations and display.
- The separate Cloudflare Worker owns the `scheduled()` Cron handler.
- The Cron Worker queries due reminder occurrences and sends email through Resend.
- Use a unique idempotency key or unique database constraint per reminder occurrence to prevent duplicate sends.
- Record delivery status, attempt count, and last error safely.
- Process a small bounded batch per invocation to respect the Free CPU limit.
- Do not assume that a scheduled reminder is reliable until the deployed Cron Trigger, timezone handling, retries, and duplicate prevention have been tested.
- Do not send an email for every transaction; send only configured reminders and essential account messages.
- If Pages cannot safely own a scheduled handler, keep the scheduled handler in the separate Worker. Do not add a paid queue or scheduler.

## 8. R2 file storage

- Receipt uploads are optional and are not part of the first backend milestone.
- Create a private R2 bucket only when the receipt-upload feature is approved.
- Bind the bucket to Pages Functions using a named R2 binding.
- The server validates owner, MIME type, file size, and allowed file purpose.
- Use short-lived signed URLs or a server-mediated upload flow.
- Store object keys and metadata in Neon.
- Verify ownership before every download.
- Never expose permanent public object URLs or R2 secret keys.

## 9. PDF reports

- Start with a browser print-to-PDF report.
- Load report data only through an authenticated, unlocked API request.
- Calculate report totals from server-authorized database records.
- Do not trust totals submitted by the browser.
- Keep report queries and calculation functions independent from the PDF presentation.
- Add a server-side PDF library only after confirming Cloudflare runtime compatibility and a real need.

## 10. Environment variables and secrets

### Public build-time variable

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` — public Clerk frontend key only.

### Pages Functions secrets / variables

- `CLERK_SECRET_KEY`
- `DATABASE_URL`
- `PIN_SESSION_SECRET`
- `APP_ORIGIN`
- `RESEND_API_KEY` — only when email sending is implemented.
- `RESEND_FROM_EMAIL` — only when email sending is implemented.
- `CLERK_WEBHOOK_SECRET` — only if a Clerk webhook is implemented.
- `RECEIPTS_BUCKET` — R2 binding name, not a secret string.

### Reminder Worker secrets / variables

- `DATABASE_URL`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `REMINDER_JOB_SECRET` only if a separately authenticated internal endpoint is genuinely required.

Rules:

- Store deployed secrets in Cloudflare's encrypted Variables and Secrets settings.
- Store local Pages Function secrets in `.dev.vars`.
- Keep `.dev.vars`, `.dev.vars.*`, `.env.local`, and all real secret files out of Git.
- Never put server secrets in `NEXT_PUBLIC_*`.
- Use separate development and production credentials.
- Do not paste real credentials into ChatGPT, screenshots, source files, or documentation.

## 11. Free-tier and usage controls

- The target is zero paid subscriptions.
- Cloudflare Pages static asset requests are free and unlimited under the documented Pages model.
- Pages Functions requests count toward the Workers Free request allowance.
- Workers Free currently documents 100,000 requests per day, 10 ms CPU per HTTP request, 10 ms CPU per Cron invocation, 128 MB memory, and up to five Cron Triggers per account.
- Pages Functions and other Workers share the account's Workers Free request allowance.
- Keep API calls efficient and avoid unnecessary polling.
- Keep reminder processing bounded and infrequent enough for the product requirement.
- Do not add paid queues, Redis, analytics platforms, or extra infrastructure without approval.
- Provider free-tier quotas and eligibility can change. Recheck the provider dashboard and official pricing before enabling each service.
- If a limit is reached, pause or safely reject the affected feature; do not automatically upgrade or activate billing.
- Configure protected API routes to fail closed when Function execution is unavailable. Never let a quota or runtime failure bypass authentication or PIN enforcement.

## 12. Deployment and local development

### Cloudflare Pages

- GitHub repository remains the source of truth.
- Production branch: `main`.
- Build command: `npx next build`.
- Build output directory: `out`.
- Root-level `functions/` is deployed as Pages Functions alongside the static output.
- Use Git integration for automatic builds and deployments.
- Use encrypted Cloudflare secrets for production and preview environments.

### Local development

- Run the Next.js static build when checking the exported frontend.
- Use `npx wrangler pages dev out` to test the generated static output and Pages Functions together.
- Provide local Function bindings/secrets through Wrangler configuration and `.dev.vars`.
- Run the reminder Worker locally from its own directory with Wrangler.
- Never use production secrets in local development.

### Reminder Worker deployment

- Keep its source and Wrangler configuration in `workers/reminders/`.
- Deploy it as a separate Cloudflare Worker in the same Cloudflare account.
- Configure the Cron Trigger in that Worker's Wrangler configuration.
- Keep its dependencies minimal and compatible with the Workers runtime.

## 13. Required proof-of-concept gates

Before building financial features, prove these in order:

1. Static Next.js export builds and serves from `out/`.
2. Cloudflare Pages serves the static frontend from GitHub.
3. A minimal Pages Function responds from `/api/health`.
4. Pages Function can read encrypted runtime secrets without exposing them.
5. Clerk frontend sign-in works in the static app.
6. Pages Function verifies a real Clerk session token.
7. Neon connection and one read-only query work from Pages Functions.
8. Drizzle migration workflow works from a controlled development environment.
9. PIN hashing and verification meet security requirements within the Free runtime limits.
10. Server-side unlock checks cannot be bypassed by calling the API directly.

Stop if a proof-of-concept fails. Do not build the remaining application on top of an unverified runtime assumption.

## 14. Official references

- Cloudflare Pages Functions: https://developers.cloudflare.com/pages/functions/
- Cloudflare Pages + static Next.js export: https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/
- Cloudflare Pages Functions pricing: https://developers.cloudflare.com/pages/functions/pricing/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Cron Triggers: https://developers.cloudflare.com/workers/configuration/cron-triggers/
- Cloudflare Pages bindings and secrets: https://developers.cloudflare.com/pages/functions/bindings/
- Clerk SDK types: https://clerk.com/docs/guides/development/sdk-development/types
- Clerk backend token verification: https://clerk.com/docs/reference/backend/verify-token
- Drizzle + Neon: https://orm.drizzle.team/docs/connect-neon
