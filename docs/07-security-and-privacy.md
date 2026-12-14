# 07 — Security and Privacy

## 1. Authentication is not the app PIN

- Clerk is the identity provider and handles Google OAuth.
- The app PIN is an additional lock gate after Clerk authentication.
- Never use the PIN as a password for Clerk.
- A valid Clerk session does not mean the app is unlocked.

## 2. PIN policy

- Start with a 6-digit numeric PIN; allow a stronger passphrase in a later version.
- Require confirmation during setup.
- Hash using a vetted password hashing library with per-user salt and appropriate work factor.
- Never store raw PIN in database, cookies, logs, analytics, URL, localStorage or sessionStorage.
- Verify on server only.
- Rate-limit failures; add progressive delay and temporary lockout.
- PIN reset requires fresh Clerk re-authentication.
- Lock state must be enforced server-side for protected data requests, not only by hiding the UI.

## 3. Session and unlock state

- Use Secure, HttpOnly, SameSite cookies in production.
- Use short-lived unlock state and configurable inactivity timeout.
- Provide manual Lock Now.
- Clear unlock state on sign-out and account switch.
- Do not store bearer tokens in localStorage.
- Avoid putting secrets in client components or public environment variables.

## 4. Authorization

Every protected server request must:
1. Resolve the authenticated Clerk user on the server.
2. Check app unlock state.
3. Validate input.
4. Query/update using authenticated `owner_id`.
5. Verify referenced wallet/category/liability/investment belongs to same owner.
6. Return only necessary fields.

Never accept `owner_id` from a client request as authority.

## 5. Secrets and environment variables

Use local `.dev.vars` for Pages Functions secrets and `.env.local` for frontend build-time settings. Store production backend secrets as Cloudflare Functions bindings. Commit only example files with empty or dummy values after verifying ignore rules.

Expected variables (exact names finalized during setup):
- Clerk publishable key
- Clerk secret key
- Neon database URL
- Resend API key
- Resend verified sender address
- R2 account/endpoint/bucket/access key/secret
- Cron/job authorization secret
- App URL
- Webhook signing secret

Never paste real secret values into AI chats, screenshots, GitHub, issue reports or source files.

## 6. Financial data safety

- Do not collect full card number, CVV, OTP, bank password or mobile banking PIN.
- Keep financial records private by default.
- Do not send transaction descriptions or amounts to analytics.
- Do not expose private R2 object URLs permanently.
- Validate uploads by MIME type and size; do not trust filename extension alone.
- Escape user-generated content when rendered.
- Protect mutations against CSRF according to framework patterns.

## 7. Backups and recovery

- Understand Neon backup/restore features and retention for the selected plan.
- Export user data in a documented format.
- Test restoring a database backup before relying on the system.
- A free hosting/database plan is not a substitute for backups.

## 8. Security acceptance tests

- User A cannot view User B's dashboard, wallet, transaction, report or file.
- Changing an ID in the URL does not bypass ownership.
- Locked session cannot call financial APIs.
- Wrong PIN attempts are rate-limited.
- PIN is absent from database plaintext, logs and browser storage.
- Expired unlock cookie is rejected.
- Upload URL expires and cannot be used to access another user's file.
- Resend and R2 credentials are absent from client bundles.

## Static export / Pages Functions security gates

- Static page HTML is public and must never contain user financial records or private tokens. Client PIN overlays and route guards do not provide data protection.
- Verify Clerk identity on every private request; bind unlock state to the verified owner and Clerk session. Use short-lived opaque unlock tokens, server-side revocation and atomic failed-attempt limits.
- Validate origin/CSRF on mutations, reject malformed input and missing or expired authentication, and prevent caching of private responses. Never fall back to public financial data on an error.
- PINs have low entropy. Use a vetted KDF with a suitable work factor and benchmark it on the actual free-tier runtime. If secure hashing is not feasible, stop before real-data use; do not use plain SHA hashing or weaken the work factor to fit limits.
- Separate the sample-data preview from the real-data release. No real finance data until deployed auth, isolation, PIN, cache and recovery checks pass.
- Protect `.dev.vars`, `.env*`, `.wrangler/` and generated outputs. Example files may be explicitly allowed only when they contain no secrets.
- Test API access without a PIN, expired/revoked unlock tokens, account switching, parallel failed attempts and unauthorized cross-user record IDs.
