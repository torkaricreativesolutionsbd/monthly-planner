# 02 — App Structure

## 1. Main navigation

Desktop: left sidebar + top bar.
Mobile: bottom navigation for the five primary destinations; secondary pages live under More/Settings.

Primary destinations:
1. Dashboard
2. Transactions
3. Calendar
4. Wallets
5. Reports

Secondary destinations:
- Categories
- Liabilities
- Investments
- Notes
- Settings
- Profile

## 2. Page map

| Route | Page | Purpose |
|---|---|---|
| `/` | Landing/redirect | Send signed-in users to app; others to sign-in |
| `/sign-in` | Clerk sign-in | Google sign-in |
| `/onboarding/pin` | PIN setup | Create and confirm app PIN |
| `/unlock` | PIN lock | Unlock existing Clerk session |
| `/app` | Dashboard | Monthly financial overview |
| `/app/transactions` | Transactions | Search/filter transaction ledger |
| `/app/transactions/new` | Add transaction | Create income, expense or transfer |
| `/app/transactions/detail/?id=<id>` | Transaction detail/edit | View/update a transaction |
| `/app/calendar` | Calendar | Bills, due dates and reminders |
| `/app/wallets` | Wallets | Manage manually tracked accounts |
| `/app/categories` | Categories | Manage income/expense categories |
| `/app/liabilities` | Liabilities | Track debts and repayments |
| `/app/investments` | Investments | Track assets and returns |
| `/app/reports` | Reports | Monthly summaries and PDF export |
| `/app/notes` | Notes | Optional notes/checklists |
| `/app/settings` | Settings | Currency, timezone, PIN, notifications |
| `/app/profile` | Profile | User profile and account options |

## 3. Dashboard layout

1. Header: greeting, selected month, profile menu.
2. Summary cards: Income, Expense, Net Cash Flow.
3. Secondary cards: Liability Outstanding, Investment Value, Investment Return.
4. Wallet balance strip/cards.
5. Income vs Expense chart.
6. Upcoming due dates.
7. Recent transactions.
8. Quick action: Add transaction.

Keep the top section compact on mobile. Do not show every chart and card above the fold.

## 4. Transaction screen

Filters:
- Month/date range
- Type: income, expense, transfer
- Wallet
- Category
- Search text

Each row:
- Date
- Description
- Category
- Wallet
- Amount
- Type indicator
- More actions

Transaction form:
- Type
- Amount
- Date
- Category (not required for transfer)
- Wallet (or source and destination wallet for transfer)
- Description
- Optional note
- Optional receipt attachment (P2)

## 5. Calendar screen

- Month/week agenda toggle (month view is sufficient for MVP).
- Date cells with small indicators for due items.
- Selected-day list.
- Add reminder action.
- Reminder detail/edit/mark-paid action.
- Overdue items remain visible until resolved or dismissed.

## 6. Wallet screen

- Wallet list with current balance.
- Add/edit/archive wallet.
- Wallet detail with ledger history.
- Transfer action.
- Do not display sensitive payment credentials.

## 7. Liabilities screen

- Summary of total outstanding.
- Liability list with lender, balance and next due date.
- Liability detail: payment history, schedule and status.
- Record repayment action.
- Repayment must update liability outstanding and wallet ledger in one database transaction.

## 8. Investments screen

- Portfolio summary: principal, current value, unrealized gain/loss.
- Investment list grouped by asset type.
- Investment detail: contributions, valuation snapshots and return events.
- Add investment and record return actions.
- Keep return types explicit: dividend, interest, realized gain, unrealized valuation change, fee, loss.

## 9. Reports screen

- Month/year selector.
- Preview key totals.
- Category breakdown.
- Download PDF.
- If PDF generation fails, show an actionable error and allow retry; never silently download a partial report.

## 10. Settings

- Base currency.
- Timezone.
- Date format.
- Change/reset app PIN.
- Email reminder preference.
- Theme.
- Export/delete account data.

## 11. Static routing and preview boundary

- Keep the existing `/` dashboard preview until authentication is implemented; the final `/` is the entry page, and `/app/` is the dashboard.
- All frontend routes must be known at build time. Use a fixed detail route and client-side ID handling with a Suspense boundary if using `useSearchParams`. Never pre-generate private user records.
- Use static auth pages and a Clerk client routing mode compatible with static export; verify OAuth callbacks in a proof of concept.
- Client navigation and redirects are UX only, not authorization. Pages Functions must independently protect every private API.
- Current mobile navigation is a preview. Implement the specified bottom navigation and More screen as actual routes become available.
