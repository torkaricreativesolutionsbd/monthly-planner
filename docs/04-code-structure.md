# 04 — Code Structure

Feature-oriented Next.js static frontend and Cloudflare Pages Functions backend. Keep financial rules out of UI components. This is a target structure, not an instruction to create empty folders.

```text
monthly-planner/
├── docs/
├── public/
│   └── _routes.json              # when Functions are added
├── functions/
│   └── api/                     # request handlers, created as needed
│       ├── auth/
│       ├── pin/
│       ├── wallets/
│       ├── categories/
│       ├── transactions/
│       ├── liabilities/
│       ├── investments/
│       ├── reminders/
│       └── reports/
├── server/                      # backend-only modules, outside routed Functions
│   ├── auth/
│   ├── db/
│   │   ├── schema/
│   │   └── migrations/
│   ├── security/
│   └── services/
├── src/
│   ├── app/
│   │   ├── page.tsx             # preview now, entry route later
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── sign-in/page.tsx
│   │   ├── unlock/page.tsx
│   │   ├── onboarding/pin/page.tsx
│   │   └── app/
│   │       ├── layout.tsx       # shared client UI, NOT an auth boundary
│   │       ├── page.tsx
│   │       ├── transactions/
│   │       │   ├── page.tsx
│   │       │   ├── new/page.tsx
│   │       │   └── detail/page.tsx
│   │       ├── wallets/
│   │       ├── categories/
│   │       ├── liabilities/
│   │       ├── investments/
│   │       ├── calendar/
│   │       ├── reports/
│   │       ├── notes/
│   │       ├── settings/
│   │       └── profile/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── charts/
│   ├── features/
│   └── lib/
│       ├── api/
│       ├── money/
│       ├── dates/
│       └── validations/
├── tests/
├── drizzle.config.ts
├── next.config.ts
├── package.json
├── tsconfig.json
├── .gitignore
├── .env.example                 # public placeholders only
├── .dev.vars.example            # server secret placeholders only
├── AGENTS.md                    # preserve generated Next.js instructions
└── README.md
```

## Responsibilities and import boundaries

- `src/app/**/page.tsx`: static route UI, never SQL or private data at build time. Use fixed paths for record detail screens; validate IDs in API handlers.
- `src/components`: reusable UI; `src/features`: feature-specific components and client hooks.
- `src/lib/api`: same-origin fetch client; keep auth tokens in memory, not localStorage.
- `src/lib/money`, `dates`, `validations`: browser-safe pure helpers shared with backend where suitable. Test calculation and date boundaries; backend must always validate inputs again.
- `functions/api`: thin HTTP handlers using `context.env`; optionally use Pages Functions `_middleware.ts` scoped to the relevant APIs. Auth bootstrap/PIN endpoints require verified identity; finance endpoints additionally require unlock state. Do not apply a blanket unlock check that prevents initial PIN setup.
- `server/`: Clerk verification, database access, PIN verification, authorization, business workflows and later email/R2 integrations. Only imported by Functions or controlled migration/test tooling. Never import these modules into `src/` frontend components. Verify the import boundary and client bundle before deployment.
- `server/db/schema`: one Drizzle schema; migrations are source-controlled and run in a controlled environment.
- `public/_routes.json`: restrict Functions invocation to API routes once Functions exist. Verify API behavior on local and deployed Pages.
- No Next.js runtime API routes, Server Actions, Proxy/Middleware or request-time server cookies. Do not use a runtime dynamic `[id]` frontend route for private records.
- Use the same route prefix `/app/` as the product page map; do not create a redundant `/dashboard/` route.
- Add configuration, dependencies, folders and tests only when required by the active milestone. Choose runtime-compatible packages after reading local framework documentation and verifying deployment behavior.

## Naming and minimalism

- React components: PascalCase.tsx; utilities: camelCase.ts; database names: plural snake_case tables, snake_case columns.
- Name functions explicitly (e.g. `recordLiabilityPayment`). No speculative event buses, microservices, duplicate helpers, generic repository framework or custom state manager.
- Keep API authorization, input validation and financial calculations auditable and single-source. No secret values in client code, Git, logs or exported HTML.
