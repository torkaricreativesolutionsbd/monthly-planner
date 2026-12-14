# Monthly Planner — Project Blueprint

A personal finance web app for tracking **Income, Expenses, Liabilities, Investments and Returns**, inspired by the feature patterns observed in the supplied Ay Bay Android APK, but implemented as an independent web application.

## Read these documents in order

1. [`docs/01-product-spec.md`](docs/01-product-spec.md) — what the app does and what is deliberately out of scope.
2. [`docs/02-app-structure.md`](docs/02-app-structure.md) — pages, navigation and modules.
3. [`docs/03-technical-architecture.md`](docs/03-technical-architecture.md) — stack and how the services connect.
4. [`docs/04-code-structure.md`](docs/04-code-structure.md) — exact folder and file responsibilities.
5. [`docs/05-user-flows.md`](docs/05-user-flows.md) — step-by-step user journeys.
6. [`docs/06-data-model.md`](docs/06-data-model.md) — database entities and relationships.
7. [`docs/07-security-and-privacy.md`](docs/07-security-and-privacy.md) — login, app PIN, data isolation and secrets.
8. [`docs/08-build-rules-and-ai-instructions.md`](docs/08-build-rules-and-ai-instructions.md) — strict rules for AI-assisted, copy-paste development.
9. [`docs/09-ay-bay-reference-analysis.md`](docs/09-ay-bay-reference-analysis.md) — what could and could not be learned from the supplied APK.
10. [`docs/10-free-tier-and-deployment-checklist.md`](docs/10-free-tier-and-deployment-checklist.md) — deployment plan and free-tier caveats.

## Product principle

Build a small, reliable, secure personal finance app first. Do not add features just because they sound impressive. Every feature must have a user story, a data model, validation, tests and a clear place in the UI.

## Selected architecture

- Frontend: Next.js App Router + TypeScript, static export
- Backend: root-level Cloudflare Pages Functions; no runtime Next.js server APIs
- Hosting: Cloudflare Pages, build `npm run build`, output `out`
- Source control: GitHub
- Database: Neon PostgreSQL
- ORM: Drizzle ORM
- Authentication: Clerk, Google sign-in enabled
- Email: Resend, subject to verified no-cost sender configuration
- File storage: Cloudflare R2 only if no-card activation is possible
- Validation: Zod
- Forms: native React first; add a form library only if needed
- UI: Tailwind CSS + a small accessible component system
- Charts: existing simple chart first; Recharts only when required
- PDF: server-generated PDF or a print-to-PDF fallback, chosen after deployment compatibility is tested

## First milestone

Current status: local static sample dashboard built; visual checks confirmed by user. Next: private GitHub repository and Cloudflare Pages sample-only deployment, then Clerk and Neon integration, then secure PIN, then finance modules. No real financial data until security gates pass. See docs/10-free-tier-and-deployment-checklist.md.

The repository docs supersede the original extracted blueprint for architecture and implementation. All services must remain free and card-free. See docs/08-build-rules-and-ai-instructions.md for review, design and delivery rules.
