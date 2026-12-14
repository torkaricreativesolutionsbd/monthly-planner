# 06 — Data Model

All user-owned tables must include `owner_id` (Clerk user ID, text). Use foreign keys and indexes. Names below are logical names; exact Drizzle definitions are created during the database milestone.

## 1. Core tables

### `user_profiles`
- `id` (primary key)
- `clerk_user_id` (unique)
- `display_name`
- `email`
- `base_currency` (ISO 4217, e.g. BDT)
- `timezone` (IANA timezone)
- `date_format`
- `created_at`, `updated_at`

### `user_security`
- `owner_id` (unique)
- `pin_hash`
- `pin_salt` (or encoded hash format that includes salt)
- `pin_hash_algorithm`
- `pin_set_at`
- `failed_pin_attempts`
- `locked_until`
- `last_unlocked_at`
- `updated_at`

Never store raw PIN. Prefer a vetted password-hashing algorithm supported by the runtime (Argon2id or scrypt; use a safe compatible library). Do not invent a custom hash algorithm.

### `wallets`
- `id`
- `owner_id`
- `name`
- `kind` (cash, mobile_wallet, bank, debit_card, credit_card, savings, other)
- `provider_label` (e.g. bKash; display label only)
- `currency`
- `opening_balance_minor`
- `is_archived`
- `created_at`, `updated_at`

### `categories`
- `id`
- `owner_id`
- `name`
- `kind` (income or expense)
- `icon_key`
- `color_key`
- `is_default`
- `is_archived`
- `created_at`, `updated_at`

### `transactions`
- `id`
- `owner_id`
- `kind` (income, expense, transfer)
- `amount_minor`
- `currency`
- `occurred_at`
- `category_id` nullable for transfer
- `wallet_id` nullable for transfer (or source/destination fields)
- `description`
- `note`
- `status` (posted, voided)
- `created_at`, `updated_at`, `deleted_at`

For transfer, use a dedicated `transfers` table or source/destination wallet fields with paired ledger movements. Do not represent a transfer as income plus expense in reports.

### `wallet_ledger_entries`
- `id`
- `owner_id`
- `wallet_id`
- `transaction_id` nullable
- `liability_payment_id` nullable
- `investment_movement_id` nullable
- `direction` (credit/debit)
- `amount_minor`
- `currency`
- `effective_at`
- `created_at`

This ledger is the authoritative source for calculated wallet balance after opening balance. Enforce exactly-once relationship to source records where practical.

## 2. Liability tables

### `liabilities`
- `id`
- `owner_id`
- `name`
- `lender_name`
- `kind` (loan, credit_card, personal_due, other)
- `original_amount_minor`
- `outstanding_amount_minor`
- `currency`
- `opened_at`
- `due_day` nullable
- `next_due_at` nullable
- `minimum_due_minor` nullable
- `status` (active, paid_off, archived)
- `note`
- timestamps

### `liability_payments`
- `id`
- `owner_id`
- `liability_id`
- `wallet_id`
- `amount_minor`
- `paid_at`
- `note`
- `created_at`

A liability payment must atomically create its payment row, wallet debit and outstanding-balance update. Add idempotency protection for retry-safe payment submission.

## 3. Investment tables

### `investments`
- `id`
- `owner_id`
- `name`
- `asset_type` (savings, fixed_deposit, stock, fund, crypto, property, other)
- `currency`
- `opened_at`
- `status`
- `note`
- timestamps

### `investment_movements`
- `id`
- `owner_id`
- `investment_id`
- `wallet_id` nullable
- `kind` (contribution, withdrawal, fee)
- `amount_minor`
- `occurred_at`
- `note`

### `investment_returns`
- `id`
- `owner_id`
- `investment_id`
- `wallet_id` nullable
- `kind` (dividend, interest, realized_gain, realized_loss, other)
- `amount_minor`
- `occurred_at`
- `note`

### `investment_valuations`
- `id`
- `owner_id`
- `investment_id`
- `value_minor`
- `valued_at`
- `note`

Do not add a valuation snapshot to cash wallet balance unless money was actually received or paid.

## 4. Reminder tables

### `reminders`
- `id`
- `owner_id`
- `title`
- `due_at`
- `amount_minor` nullable
- `currency` nullable
- `related_type` nullable
- `related_id` nullable
- `email_enabled`
- `status` (upcoming, paid, dismissed, cancelled)
- `recurrence_rule` nullable
- timestamps

### `reminder_deliveries`
- `id`
- `owner_id`
- `reminder_id`
- `occurrence_key`
- `channel` (email)
- `status` (pending, sent, failed)
- `provider_message_id`
- `sent_at`
- `error_code`
- `created_at`

Unique constraint: `(reminder_id, occurrence_key, channel)`.

## 5. Files and optional notes

### `attachments`
- `id`
- `owner_id`
- `object_key`
- `original_filename`
- `mime_type`
- `size_bytes`
- `related_type`
- `related_id`
- `created_at`

### `notes` (P2)
- `id`
- `owner_id`
- `title`
- `body`
- `created_at`, `updated_at`, `deleted_at`

## 6. Relationships and constraints

- Every foreign key relationship must be owner-checked in server code.
- Use `ON DELETE RESTRICT` for financial records unless a deliberate deletion workflow exists.
- Prefer soft-delete for transactions to avoid accidental loss.
- Add indexes:
  - `(owner_id, occurred_at)`
  - `(owner_id, kind, occurred_at)`
  - `(owner_id, wallet_id, effective_at)`
  - `(owner_id, due_at, status)`
  - `(owner_id, liability_id, paid_at)`
- Store all timestamps in UTC (`timestamptz`); convert for display using user timezone.
- Use integer minor units or exact `numeric`; never use floating-point money arithmetic.

## Additional security schema requirement

- Before PIN implementation, design a server-side unlock-session record with a hashed high-entropy token, verified Clerk owner/session binding, expiry, revocation and last activity. Do not use a global last-unlocked timestamp alone as authorization.
- Failed-attempt updates and lockouts must be atomic and tested against concurrent requests. Add the actual schema only during its milestone.
- Choose a Neon/Drizzle runtime driver that supports the atomic transaction workflows required for transfers, liability repayments and investment movements. Verify these in integration tests before shipping.
