# 10 — Free-Tier and Deployment Checklist

## 1. Cost objective

Target: launch and operate the personal app using provider free tiers where available. "Free" is not guaranteed forever and provider quotas, eligibility, limits and billing rules can change. Verify the current pricing/terms in each provider dashboard before relying on it.

A free tier may impose limits on:
- Monthly active users/authentication.
- Database storage, compute, connections and backup retention.
- Build minutes, bandwidth, function duration and requests.
- Email volume and verified sender/domain requirements.
- R2 storage, operations and egress/related features.
- Scheduled job frequency and execution limits.

Do not add paid services without explicit approval.

## 2. Provider setup checklist

### GitHub
- Create a private repository.
- Add `.gitignore`.
- Commit corrected docs with the existing tested preview; inspect staged files before committing.
- Never commit `.env.local`, API keys, database URLs or exported financial data.

### Cloudflare Pages
- Create the Pages project connected to GitHub.
- Use tested Next.js static export: build `npm run build`, output `out`, repository root; no full-stack adapter. Add Pages Functions under root `functions/` at the API milestone.
- Add environment variables as encrypted secrets.
- Deploy a minimal proof-of-concept before building all routes.
- Confirm whether scheduled reminder work needs a separate Cloudflare Worker.

### Neon
- Create a PostgreSQL project.
- Copy the connection string into local environment variables and Cloudflare secret settings.
- Use pooled connection string if required by the serverless runtime.
- Run migrations from a controlled development environment.
- Confirm backup/restore options and connection limits.

### Clerk
- Create an application.
- Enable Google sign-in.
- Configure allowed redirect URLs for local and deployment domains. Clerk production setup requires a controllable domain/DNS and custom Google OAuth credentials; confirm a no-cost option before live private-data use. Development instance is for testing, not a production-security substitute.
- Add publishable and secret keys to the correct environments.
- Test sign-in, sign-out, session expiry and account switching.

### Resend
- Create API key.
- Verify sender-domain requirements and a no-cost sender option. If unavailable, keep in-app reminders and defer external email delivery.
- Store key server-side only.
- Test a single transactional email before enabling reminder automation.
- Keep user email preference and delivery status in database.

### Cloudflare R2
- Create a private bucket only when attachment feature is ready AND activation without a payment method is confirmed. Otherwise defer; no paid checkout.
- Create least-privilege credentials.
- Configure CORS only for the actual app origin and required methods.
- Test signed upload and download.
- Never expose bucket publicly by default.

## 3. Local environment

Use `.env.local` only for frontend public build-time settings; `.dev.vars` is the local Pages Functions secret file. Commit placeholder examples only and ignore real values, including `.dev.vars*` and `.env*` (with explicit safe example exceptions). Configure Cloudflare production bindings separately. Example names (finalize when needed):

```env
# Frontend: .env.example
NEXT_PUBLIC_APP_URL=http://localhost:8788
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
```

```env
# Backend: .dev.vars.example
CLERK_SECRET_KEY=
DATABASE_URL=
RESEND_API_KEY=
RESEND_FROM_EMAIL=
R2_BUCKET_NAME=
REMINDER_JOB_SECRET=
CLERK_WEBHOOK_SECRET=
```

Do not paste actual secret values into documentation or chat.

## 4. Deployment gates

First public preview deployment: sample data only, successful lint/typecheck/build, no secrets, and mobile preview verified. Do not connect real financial data yet.

Before the first real-data production release:
- [ ] App runs locally.
- [ ] Lint, typecheck and build pass.
- [ ] Clerk Google sign-in works on production domain.
- [ ] Database migration completed.
- [ ] User isolation tests pass.
- [ ] PIN lock cannot be bypassed by calling an API directly.
- [ ] Environment variables are configured as secrets.
- [ ] No secrets are present in Git history.
- [ ] PDF report matches on-screen totals.
- [ ] Reminder schedule and duplicate prevention are tested.
- [ ] Backup and restore procedure is understood.
- [ ] Mobile layout is usable.

## 5. Cost-control rules

- Start with one Neon database and one Next.js application.
- Avoid Redis, paid queues, analytics suites and third-party chart services.
- Do not enable email for every transaction; only reminders and essential account messages.
- Keep receipt uploads optional until storage is needed.
- Use scheduled jobs only at a frequency supported by the free plan.
- Add a usage check before launching any feature that can generate significant email, storage or compute usage.
- If a free-tier limit is reached, pause the feature and ask the user before upgrading.

## 6. Suggested implementation milestones

1. Repository, Next.js shell, Cloudflare deployment proof.
2. Clerk Google sign-in and protected API proof; verify production domain feasibility.
3. Neon + Drizzle schema and migrations; integrated Pages Functions proof.
4. PIN setup, unlock, lock and rate limiting; benchmark secure KDF before enabling real financial data.
5. Wallets and categories.
6. Income/expense/transfer transactions.
7. Dashboard and month filters.
8. Liabilities and repayments.
9. Investments and return tracking.
10. Calendar, reminders and Resend.
11. Reports and PDF.
12. R2 receipts, notes and polish.
13. Security review, backups and production launch.

Do not skip ahead because a later feature looks more exciting.

## 7. Known blockers and verification gates

- No payment card and no paid upgrades. Do not assume that a free usage allowance means activation is card-free.
- Pages Functions quotas and CPU limits must be measured for the selected Clerk verification and PIN hashing approach. If security cannot be maintained, stop real-data deployment and review alternatives.
- R2 and production Resend delivery are conditional on account activation/sender prerequisites. In-app reminders and direct PDF downloads remain independent.
- Clerk production deployment needs domain control and provider-specific OAuth configuration (see https://clerk.com/docs/guides/development/deployment/production and https://clerk.com/docs/guides/configure/auth-strategies/social-connections/google). Do not buy a domain or weaken auth; evaluate no-cost options at the auth milestone.
- Static preview and the final finance app are different gates. A working public sample preview is not proof that the complete app can run securely without cost.
