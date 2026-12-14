# 01 — Product Specification

## 1. Product purpose

Monthly Planner is a responsive, private personal-finance web app. It helps one signed-in user understand where money comes from, where it goes, what they owe, what they own as investments and what return those investments generate.

The app must work well on mobile and desktop. The first release is a personal finance tracker, not a banking app. The currently implemented public dashboard is a sample-data preview only; remove demo figures before enabling real data.

## 2. Core financial concepts

Use these distinct record types. Never combine them into one ambiguous "transaction type".

| Type | Meaning | Example |
|---|---|---|
| Income | Money received | Salary, freelance payment |
| Expense | Money spent | Rent, groceries |
| Liability | Money owed by the user | Personal loan, credit-card balance |
| Investment | Money allocated to an asset | Deposit, stocks, fund |
| Return | Gain, income or loss from an investment | Dividend, interest, realized gain |

A transfer between two of the user's own wallets is not income or expense. It must be represented as a transfer and must not inflate income/expense totals.

## 3. MVP scope (build in this order)

### P0 — required for first usable release
- Google sign-in through Clerk.
- User profile and settings.
- App-level PIN setup after first successful login.
- PIN lock on subsequent app visits/reloads, while the Clerk session remains signed in. Re-entry must be tested with server-side enforcement; browser lifecycle detection has limitations.
- Dashboard with selected month, income, expenses, net cash flow and recent activity.
- Add, edit, view and soft-delete income/expense transactions.
- Custom categories, with separate income and expense category types.
- Wallets/accounts: cash, bKash, bank account, Visa/credit card as manually tracked accounts.
- Monthly transaction list and filters.
- Data isolation: a user can access only their own records.

### P1 — complete the personal finance workflow
- Liabilities: lender/person, original amount, current outstanding, due date, minimum due, payment history.
- Calendar and reminders for bill, liability and recurring-payment due dates.
- Investments: asset name/type, invested amount, purchase date, current valuation.
- Investment returns: dividend/interest/profit/loss records linked to an investment.
- Monthly and custom date-range reports.
- Export monthly report as PDF.
- Dashboard charts and month-to-month comparison.

### P2 — convenience
- Recurring income/expense templates.
- Transaction receipt attachment in R2.
- Notes and checklist.
- CSV export/import.
- Optional dark mode.
- Notification preferences and email reminders.

## 4. Dashboard requirements

The dashboard must show:
- Selected month and year.
- Total income.
- Total expenses.
- Net cash flow = income minus expenses.
- Total liability outstanding (not treated as an expense until a payment is recorded).
- Total invested principal and current investment value.
- Investment return for the selected period.
- Wallet balances.
- Upcoming bills and liability payments.
- Recent transactions.
- Monthly income/expense chart.

All totals must be calculated from database records for the signed-in user and selected date range. Do not hard-code sample totals into production components.

## 5. Wallet/account requirements

A wallet is a manually tracked money account, not a live integration with a payment provider.

Examples: Cash, bKash, Nagad, Visa card, savings account, bank account.

Each wallet should have:
- Name
- Account type
- Optional provider label
- Opening balance
- Currency
- Active/archived status
- Optional display color/icon

Rules:
- Do not collect card number, CVV, PIN, OTP or online banking password.
- A Visa card entry is only a label and manually maintained balance/account.
- Wallet transfers must create balanced debit/credit ledger entries.
- Wallet balance must be derived from opening balance plus posted ledger movements.

## 6. Calendar and reminders

A reminder has a title, due date/time, optional amount, optional linked liability/bill/recurring template, status and notification preference.

Statuses: upcoming, due today, overdue, paid, dismissed.

The app should show reminders in:
- Calendar view
- Upcoming list
- Dashboard summary

Reminder delivery must be idempotent: the same reminder occurrence must not send duplicate emails. In-app reminders remain the source of truth; email is an additional notification channel.

## 7. Monthly report

PDF report should include:
- User-selected month and currency.
- Opening and closing wallet balances.
- Total income, expenses and net cash flow.
- Expense breakdown by category.
- Income breakdown by category.
- Liability opening/closing outstanding and payments made.
- Investment contributions, current valuation and returns (clearly separated).
- Transaction list with date, description, category, wallet and amount.
- Report generation timestamp.

Do not label investment contributions as expenses. Do not label liability principal repayments as ordinary expenses; show them separately.

## 8. UX principles

- Mobile-first, simple language and clear empty states.
- A primary "Add transaction" action available from the dashboard.
- Use explicit labels and confirmation for destructive actions.
- Forms must show validation errors beside the relevant fields.
- Amounts always show currency.
- Dates use the user's selected timezone.
- Provide search, filters and pagination for long transaction lists.
- Avoid decorative features that make financial data harder to read.

## 9. Out of scope for MVP

- Real bank synchronization or payment initiation.
- Automatic bKash/Nagad/Visa transaction imports.
- Storing payment card credentials.
- Shared/family accounts.
- Tax advice, investment recommendations or automated portfolio trading.
- OCR receipt scanning.
- Native Android/iOS apps.
- Multi-currency conversion unless explicitly added in a later version.

## 10. Acceptance criteria

A release is not complete until:
- A user can sign in with Google.
- A new user can set a PIN.
- Reloading the app shows the PIN lock without forcing Google sign-in again, provided Clerk's session is valid.
- User A cannot read or modify User B's data by changing a URL, ID or request payload.
- Income, expense and transfer calculations are correct.
- Month filters work across month/year boundaries.
- Liability payment reduces outstanding balance exactly once.
- A monthly PDF matches the figures shown in the app.
- No secrets or private keys are committed to GitHub.
