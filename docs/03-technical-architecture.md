# 03 — Technical Architecture

## 1. Architecture overview

Browser → Next.js static export (Cloudflare Pages) → same-origin `/api/*` Pages Functions → Drizzle ORM → Neon PostgreSQL.

Next.js runs at build time, not as a request-time server. Do not use Next.js Server Actions, request-time cookies, Proxy/Middleware or dynamic API route handlers. Private data is fetched at runtime only after server authorization.

External services:
- Clerk: identity, Google OAuth and session.
- Resend: transactional email reminders.
- Cloudflare R2: receipt/file objects.
- Cloudflare Pages: deployment/hosting.
- GitHub: source repository and deployment trigger.

The browser must never connect directly to Neon or R2 using secret credentials. All writes and private reads go through server-side code.

## 2. Stack

| Concern | Choice | Rule |
|---|---|---|
| App | Next.js App Router + TypeScript | Static export; client-side runtime API calls |
| Hosting | Cloudflare Pages + Pages Functions | `npm run build` → `out/`; Functions live at repository root |
| Repo | GitHub | Private repository; verify build before pushing; use branch protection if available at no cost |
| Database | Neon PostgreSQL | Production database; no local-only data source |
| ORM | Drizzle ORM | Schema and migrations are source-controlled |
| Auth | Clerk | Static-compatible client SDK; verify session tokens in Functions using a supported backend SDK |
| Email | Resend | Server-only API key |
| File storage | Cloudflare R2 | Private bucket; signed upload/download URLs |
| Validation | Zod | Validate all untrusted input on server |
| UI | Tailwind CSS | Shared components; no ad-hoc style duplication |
| Charts | Recharts | Dashboard/report visualizations |

## 3. Authentication and PIN

Clerk authenticates the person. The app PIN is a separate local application gate; it is not a replacement for Clerk authentication.

Expected behavior:
1. User signs in using Google via Clerk.
2. First sign-in: if no PIN verifier exists, route to PIN setup.
3. Store only a salted, slow password hash of the PIN on the server. Never store the raw PIN.
4. On subsequent visits, if Clerk session is valid, show app PIN lock before rendering private finance pages.
5. After successful PIN verification, create a short-lived server-validated unlock state.
6. On sign-out, account switch, expiry or explicit lock, invalidate unlock state.
7. PIN reset requires re-authentication through Clerk (and ideally email verification), not a guessable "forgot PIN" flow.

Important browser behavior:
- A web app cannot guarantee a PIN prompt on every tab focus or every browser restart with perfect reliability.
- Implement a server-side lock state plus a configurable inactivity timeout.
- Pages Functions issue and validate Secure, HttpOnly, SameSite unlock cookies in production; bind unlock state to verified Clerk user and session, with server-side expiration and revocation.
- Verify token issuer, signature, expiry and allowed origin/authorized party as applicable. Never trust client-provided identity.
- Require same-origin mutation checks; no permissive CORS on private endpoints. Return private data with `Cache-Control: no-store`.
- Benchmark a vetted slow PIN KDF on deployed free-tier Functions before finalizing it; do not lower security to pass CPU limits. If infeasible, stop and review safe alternatives before storing real data.
- Do not rely only on React state or localStorage; users can modify those.
- Provide "Lock now" action.
- Consider WebAuthn/biometrics only as a later enhancement.

## 4. Data ownership

Every user-owned table has an `owner_id` referencing the Clerk user ID (stored as text).
Every query must include `owner_id = authenticatedUserId`.
Never trust an owner ID supplied by the browser.
Use helper functions such as `requireUser()` and `assertOwner()` in server-side code.
For sensitive mutations, fetch the row by both record ID and owner ID before updating/deleting.

## 5. Database access

- Use Drizzle ORM.
- Keep schema in one canonical schema directory.
- Use migrations; do not edit production tables manually as a normal workflow.
- Use parameterized ORM queries; never concatenate user input into SQL.
- Add indexes for owner/date, owner/type/date and foreign-key lookup patterns.
- Store money as integer minor units (e.g. cents/poisha) or PostgreSQL `numeric`; choose one convention and document currency precision. Avoid JavaScript floating-point arithmetic for money.
- Use ISO currency codes.

## 6. Email and reminders

- Resend sends email from server-side code only.
- Save each reminder occurrence and notification delivery status.
- A scheduled job finds due reminder occurrences and sends email.
- Use an idempotency key/unique database constraint so retries cannot send the same occurrence twice.
- Cloudflare Cron Triggers typically run on a schedule through a Worker. Confirm the selected Cloudflare deployment architecture supports the scheduled handler. Pages Functions cannot be assumed to provide scheduled execution. Evaluate a companion free Worker only at the reminder milestone; if unavailable without payment, keep in-app reminders and mark background email delivery unavailable.
- Do not claim reminders are reliable until the scheduled job is deployed and tested.

## 7. R2 file flow

1. Authenticated user requests upload intent from server.
2. Server validates file type, size and owner.
3. Server returns a short-lived signed upload URL (or uses a server-mediated upload).
4. Browser uploads to private R2 object.
5. Server stores object key and metadata in database.
6. Downloads use short-lived signed URLs after ownership checks.
7. Never expose R2 secret access keys in client bundles.

MVP can launch without attachments. Add R2 only if no-payment-method activation is confirmed; otherwise defer receipt uploads. Do not expose a public bucket as a workaround.

## 8. PDF generation

PDF content must be generated from server-authorized database data for the selected owner and period.
Do not trust totals sent by the browser.
Choose one implementation after testing Cloudflare runtime compatibility:
- Server-side PDF library supported by the selected runtime, or
- HTML report route with browser print-to-PDF as an initial fallback.

The report query and calculation module must be independent of the PDF rendering method.

## 9. Error handling and observability

- Show friendly user-facing messages.
- Log technical errors server-side without logging PINs, tokens, card data or financial notes.
- Use request IDs for debugging.
- Never return stack traces or environment variables to the browser.
- Add basic health checks for database and scheduled reminder handler.

## 10. Deployment decision gate

Before implementing advanced features, deploy a tiny proof of concept to Cloudflare:
- First deploy the static sample-only preview from GitHub; it must contain no real financial data or secrets.
- Then test Pages Functions, Clerk sign-in, Neon/Drizzle migration and a private API on the deployment domain.
- Verify `context.env` server bindings and build-time public keys are separated.
- Check Clerk production domain/DNS and Google OAuth requirements before real-data launch.
- Verify PIN hashing, unlock enforcement and runtime limits before enabling finance CRUD.
If any of these fail, resolve the hosting/runtime mismatch before writing more modules.

## 11. Deployment configuration boundary

- Keep the tested `output: "export"`, `trailingSlash: true`, unoptimized images and Tailwind Turbopack loader. Cache Components and Partial Prefetching remain disabled for static export.
- Use `public/_routes.json` when Functions are introduced to restrict invocation to API paths; test that APIs fail closed rather than serving static fallbacks.
- Use local `.dev.vars` (ignored by Git) for Wrangler secrets; frontend `.env.local` is separate. Configure production Functions secrets in Cloudflare; never prefix secrets with `NEXT_PUBLIC_`.
- Pin a tested compatibility date when Functions are introduced. Pin tool versions as needed, without gratuitous upgrades.
- Official references: https://developers.cloudflare.com/pages/functions/get-started/ ; https://developers.cloudflare.com/pages/functions/routing/ ; https://clerk.com/docs/guides/development/deployment/production ; https://clerk.com/docs/guides/configure/auth-strategies/social-connections/google .
