# 04 — Code Structure

## 1. Project structure

Use the following structure as the target architecture. Create folders only when their milestone begins; do not generate empty folders for future features.

```text
monthly-planner/
├── docs/
│   ├── 01-product-spec.md
│   ├── 02-app-structure.md
│   ├── 03-technical-architecture.md
│   ├── 04-code-structure.md
│   ├── 05-user-flows.md
│   ├── 06-data-model.md
│   ├── 07-security-and-privacy.md
│   ├── 08-build-rules-and-ai-instructions.md
│   ├── 09-ay-bay-reference-analysis.md
│   └── 10-free-tier-and-deployment-checklist.md
├── functions/                         # Cloudflare Pages Functions backend
│   ├── _shared/                       # Not public routes
│   │   ├── auth.ts
│   │   ├── db.ts
│   │   ├── env.ts
│   │   ├── http.ts
│   │   ├── pin.ts
│   │   └── validation.ts
│   └── api/
│       ├── health.ts
│       ├── me.ts
│       ├── pin/
│       │   ├── setup.ts
│       │   ├── verify.ts
│       │   └── lock.ts
│       ├── wallets/
│       │   └── index.ts
│       ├── categories/
│       │   └── index.ts
│       ├── transactions/
│       │   ├── index.ts
│       │   └── [id].ts
│       ├── liabilities/
│       │   ├── index.ts
│       │   └── [id].ts
│       ├── investments/
│       │   ├── index.ts
│       │   └── [id].ts
│       ├── reminders/
│       │   └── index.ts
│       └── reports/
│           └── monthly.ts
├── workers/
│   └── reminders/                     # Separate scheduled Cloudflare Worker
│       ├── src/
│       │   └── index.ts
│       └── wrangler.jsonc
├── public/
├── src/
│   ├── app/                           # Static Next.js UI routes only
│   │   ├── sign-in/
│   │   │   └── page.tsx
│   │   ├── unlock/
│   │   │   └── page.tsx
│   │   ├── onboarding/
│   │   │   └── pin/
│   │   │       └── page.tsx
│   │   ├── app/
│   │   │   ├── page.tsx
│   │   │   ├── transactions/
│   │   │   │   └── page.tsx
│   │   │   ├── wallets/
│   │   │   │   └── page.tsx
│   │   │   ├── categories/
│   │   │   │   └── page.tsx
│   │   │   ├── liabilities/
│   │   │   │   └── page.tsx
│   │   │   ├── investments/
│   │   │   │   └── page.tsx
│   │   │   ├── calendar/
│   │   │   │   └── page.tsx
│   │   │   ├── reports/
│   │   │   │   └── page.tsx
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   ├── features/
│   │   ├── auth/
│   │   ├── pin/
│   │   ├── dashboard/
│   │   ├── transactions/
│   │   ├── wallets/
│   │   ├── categories/
│   │   ├── liabilities/
│   │   ├── investments/
│   │   ├── reminders/
│   │   └── reports/
│   └── lib/
│       ├── api/
│       │   └── client.ts
│       ├── dates/
│       ├── money/
│       ├── validations/
│       └── db/
│           └── schema/
├── tests/                             # Add when the test milestone begins
├── drizzle/
│   └── migrations/
├── drizzle.config.ts
├── wrangler.jsonc                    # Pages project configuration, when needed
├── .dev.vars.example
├── .env.example
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
├── AGENTS.md
├── .gitignore
└── README.md
```

Notes:

- This is a target structure, not an instruction to create every listed file immediately.
- API routes live in root `functions/`, not in `src/app/api/`.
- The reminder Worker has its own `wrangler.jsonc`.
- `out/`, `.next/`, `node_modules/`, and `.wrangler/` are generated/local folders and must not be committed.
- Never create a second ORM, a second database, or a separate Node.js API server.

## 2. File responsibilities

### `src/app/`

- Static Next.js route pages and shared layout only.
- No SQL, secret access, PIN hashing, or server-side financial mutations.
- No Next.js Server Actions or request-time Route Handlers.
- User-specific data is loaded from the authenticated Pages Functions API after sign-in and PIN unlock.
- Avoid dynamic user-specific Next.js route segments unless compatible with static export.

### `src/features/`

- Feature-specific UI, client-side state, and feature-level display logic.
- Keep components focused on one real feature.
- Do not put database clients or secret-bearing modules here.
- Do not duplicate business calculations in UI components.

### `src/components/`

- `ui/`: generic reusable visual components.
- `layout/`: sidebar, header, mobile navigation, and page shell.
- `shared/`: reusable components used by more than one feature.
- Do not create a component for a one-off element unless reuse or clarity justifies it.

### `src/lib/api/`

- `client.ts`: one shared browser API client.
- Attach the current Clerk session token to API requests.
- Use same-origin `/api/*` endpoints.
- Handle JSON parsing, safe API errors, and common request headers.
- Never place server secrets or direct database access in this folder.

### `src/lib/money/` and `src/lib/dates/`

- Pure functions only.
- Money arithmetic must use integer minor units or exact decimal arithmetic.
- Date calculations must use explicit timezone rules.
- These functions may be shared by the frontend and Pages Functions only if they have no browser-only or server-only dependencies.
- Add unit tests for financial calculations and month boundaries.

### `src/lib/db/schema/` and `drizzle/`

- Drizzle schema definitions and source-controlled migrations.
- No browser imports.
- Keep the schema as the single source of truth.
- Do not edit production database tables manually as the normal workflow.

### `functions/`

- The only HTTP backend for the Pages project.
- Use Cloudflare Pages Function handlers.
- All private API requests verify Clerk authentication and app unlock state on the server.
- Validate all untrusted input with Zod.
- Every database operation scopes records to the authenticated Clerk user ID.
- Keep shared server-only helpers under `functions/_shared/`.
- Do not import browser components or client-only Clerk modules.

### `functions/_shared/`

- `auth.ts`: Clerk session verification and authenticated user resolution.
- `pin.ts`: server-side PIN verification, rate limiting, and unlock-session validation.
- `db.ts`: Neon + Drizzle connection using runtime environment bindings.
- `env.ts`: typed Pages Function environment contract.
- `http.ts`: consistent JSON responses and safe errors.
- `validation.ts`: shared server validation helpers.
- Add a helper only when a real route needs it.

### `workers/reminders/`

- The separate scheduled Worker only.
- `src/index.ts` contains the scheduled handler and reminder dispatch workflow.
- `wrangler.jsonc` contains its runtime configuration and Cron schedule.
- Use the same Neon data model and Resend service.
- Do not duplicate financial calculation rules.
- Keep each scheduled run bounded and idempotent.

## 3. Import boundaries

- Browser/client code must never import `functions/`, server secrets, database clients, Resend clients, or R2 secret clients.
- Pages Functions must not import React components or browser-only modules.
- Reminder Worker code must not import UI code.
- Pure money/date functions may be shared if they remain runtime-neutral.
- Do not import Node-only libraries into Cloudflare runtime code unless compatibility is verified.
- Do not use `process.env` inside Pages Functions; use `context.env`.
- Do not expose private variables with the `NEXT_PUBLIC_` prefix.

## 4. Naming conventions

- React components: `PascalCase.tsx`.
- Utilities and server modules: `camelCase.ts`.
- Database tables: plural `snake_case`.
- Database columns: `snake_case`.
- API handlers: use the Cloudflare Pages route file convention.
- Server operations: explicit verbs such as `createExpense`, `recordLiabilityPayment`, and `verifyAppPin`.
- Avoid vague names such as `handleData`, `processThing`, or `commonFunction`.

## 5. Avoid premature abstraction

- Do not create a generic plugin system, event bus, microservice, repository framework, or custom state manager.
- Do not add Redis, queues, KV, Durable Objects, or another database unless a real requirement needs them and the Free plan compatibility is verified.
- Do not create empty files for future features.
- Do not add receipt storage before the R2 milestone.
- Do not add PDF libraries before the report milestone proves browser print-to-PDF is insufficient.
- Do not add a test framework until the first testable business-logic milestone.
