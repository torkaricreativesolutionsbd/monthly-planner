# 09 — Ay Bay APK Reference Analysis

## 1. Supplied file

- File: `com.my_ay_bay.my_ay_bay_1.3.47.xapk`
- Package: `com.my_ay_bay.my_ay_bay`
- App label: Ay Bay
- Version: 1.3.47 (version code 112)
- Package contents: base APK and Android configuration splits.
- The base APK contains Flutter assets and compiled application code.
- The inspected application code strings identify a Flutter app with modules for transactions, wallets, budgets, categories, PIN, invoices/PDF, reminders/notifications, liabilities/dues, investments/returns and other utilities.

## 2. Feature evidence found in compiled strings/assets

Observed internal feature/module names include:
- Home, add transaction, transaction list, transaction trash.
- Income/expense filters, monthly income, total income, expense graph.
- Wallet model, wallet balance history, add/delete wallet.
- Category model, category management and category guessing.
- Budget screen/controller.
- Recurring management screen.
- Login security, PIN setup and PIN check screens.
- Invoice settings, transaction invoice view and server PDF service.
- Local notification service, notification screen and notification permission.
- Dues/person ledger, payment/transaction detail and person reports.
- Notes, checklist and recycle-bin screens.
- Quick-entry management.
- Family/multi-account, profile, activity, FAQ and premium modules.

Asset names include a bKash image, Google icon and application branding assets. This is evidence of UI/branding references, not proof of a live bKash payment integration.

## 3. Important limitations

This was static inspection of the supplied XAPK and compiled Flutter artifacts. It does not reveal:
- Original Dart source files in readable form.
- Complete screen layouts or every user interaction.
- Backend source code, private APIs, database schema or server configuration.
- Whether every visible feature is enabled for every account.
- Provider contracts or credentials.
- Exact business rules where the compiled binary does not expose enough information.

Therefore, this document records observed feature evidence, not a claim that the app has been fully cloned or reverse-engineered.

## 4. What Monthly Planner will reuse conceptually

- Monthly overview and income/expense reporting.
- Wallet/account list and wallet balance history.
- Categories and budgets.
- Recurring entries and due-date reminders.
- PIN gate separate from account login.
- PDF reports.
- Liability/person ledger concepts.
- Notes/checklists as optional later modules.

## 5. What Monthly Planner will deliberately improve/clarify

- Separate income, expense, transfer, liability, investment contribution and investment return semantics.
- Explicit data ownership and server-side authorization.
- No collection of card credentials.
- Shared calculation logic for dashboard and PDF.
- Clear MVP/P1/P2 rollout to avoid building too much at once.
- Web-first responsive experience instead of copying the Android implementation.
