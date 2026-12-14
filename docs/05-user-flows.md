# 05 — User Flows

## Flow A — First-time sign-in and PIN setup

1. User opens the app.
2. User chooses "Continue with Google".
3. Clerk completes authentication.
4. Server checks whether the user profile and PIN verifier exist.
5. If first visit, show onboarding and PIN setup.
6. User enters PIN and confirms it.
7. Server validates PIN policy, hashes it with a unique salt and stores the verifier.
8. Server creates the authenticated unlock state.
9. User lands on the dashboard.

Failure cases:
- PINs do not match → show inline error.
- PIN too simple/invalid → explain the requirement.
- Server save fails → do not pretend setup succeeded; allow retry.

## Flow B — Returning visit

1. User opens the site.
2. Clerk checks existing session.
3. If no valid Clerk session, show sign-in.
4. If session exists but app is locked, show PIN screen.
5. User enters PIN.
6. Server verifies PIN with rate limiting.
7. Server issues a short-lived HttpOnly unlock cookie.
8. User enters the app.

Lock behavior:
- "Lock now" immediately invalidates unlock state.
- Inactivity timeout locks the app.
- Account switch/sign-out invalidates the unlock state.
- Wrong PIN attempts are rate-limited and logged without storing the PIN.

## Flow C — Add income or expense

1. User taps Add transaction.
2. Selects Income or Expense.
3. Enters amount, date, category, wallet and description.
4. Client shows basic validation feedback.
5. Server repeats validation using Zod.
6. Server verifies category and wallet belong to the user.
7. Server writes the record.
8. Dashboard and transaction list revalidate.
9. Show success confirmation.

## Flow D — Transfer between wallets

1. User chooses Transfer.
2. Selects source wallet and destination wallet.
3. Enters amount, date and optional note.
4. Server verifies both wallets belong to the user and are different.
5. Server creates one transfer record with paired ledger movements inside one database transaction.
6. No income or expense total changes.
7. Both wallet balances update.

## Flow E — Create liability and record payment

1. User adds a liability with lender, starting amount and due details.
2. Server stores liability and optional reminder.
3. On payment, user selects liability, wallet, amount and date.
4. Server checks payment does not exceed outstanding unless overpayment is explicitly supported.
5. In one database transaction, create payment record, create wallet ledger debit and reduce outstanding balance.
6. Mark reminder paid or update next due date.
7. Dashboard and liability detail refresh.

## Flow F — Investment and return

1. User creates an investment with name/type, date, principal and currency.
2. User records additional contributions as investment movements.
3. User records dividend/interest/realized gain or loss as a return event.
4. User can optionally add valuation snapshots.
5. Portfolio summary distinguishes invested principal, current value and realized return.
6. Never double-count a valuation change as cash income.

## Flow G — Reminder

1. User creates a bill/reminder and due date.
2. Reminder appears in calendar and upcoming list.
3. Scheduled job finds due notification occurrence.
4. Job checks the occurrence has not already been sent.
5. Resend sends email if user enabled email reminders.
6. Delivery status and provider response ID are recorded.
7. User marks item paid, dismisses it or edits its next due date.

## Flow H — Monthly PDF report

1. User opens Reports.
2. Selects month/year.
3. Server fetches only the user's records for that date range and relevant opening balances.
4. Calculation service computes totals using the canonical financial rules.
5. Report preview displays totals.
6. User selects Download PDF.
7. Server generates the report from the same calculation result.
8. PDF is returned with a safe filename.
9. Report totals must match the dashboard/report preview.

## Flow I — Data export and account deletion

1. User requests export or deletion in Settings.
2. Require recent Clerk re-authentication.
3. Export produces user-owned data only.
4. Deletion requires explicit confirmation and clear warning.
5. Delete dependent records in correct order or use safe cascading constraints.
6. Remove associated R2 objects.
7. Document any legally/operationally required retention before implementation.

## Static frontend implementation notes

- All auth pages are static shells. Use a verified Clerk client session and same-origin Pages Functions for auth/PIN status, setup, unlock and lock. API checks, not client redirects, enforce access.
- On a new entry/reload, clear displayed financial data and require the intended PIN re-entry flow before fetching it again; invalidate the relevant server unlock state. Test browser restore, multiple tabs, sign-out and account switch. Browser lifecycle events alone are not a security guarantee.
- Report downloads and mutations use protected Functions. No private data is emitted at build time.
- If scheduled email or R2 is blocked by no-card requirements, keep in-app reminders and PDF download available and clearly label unavailable optional features.
