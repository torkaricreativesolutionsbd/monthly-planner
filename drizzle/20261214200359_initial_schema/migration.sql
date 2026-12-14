CREATE TYPE "category_kind" AS ENUM('income', 'expense');--> statement-breakpoint
CREATE TYPE "investment_asset_type" AS ENUM('savings', 'fixed_deposit', 'stock', 'fund', 'crypto', 'property', 'other');--> statement-breakpoint
CREATE TYPE "investment_movement_kind" AS ENUM('contribution', 'withdrawal', 'fee');--> statement-breakpoint
CREATE TYPE "investment_return_kind" AS ENUM('dividend', 'interest', 'realized_gain', 'realized_loss', 'other');--> statement-breakpoint
CREATE TYPE "ledger_direction" AS ENUM('credit', 'debit');--> statement-breakpoint
CREATE TYPE "liability_kind" AS ENUM('loan', 'credit_card', 'personal_due', 'other');--> statement-breakpoint
CREATE TYPE "liability_status" AS ENUM('active', 'paid_off', 'archived');--> statement-breakpoint
CREATE TYPE "reminder_delivery_channel" AS ENUM('email');--> statement-breakpoint
CREATE TYPE "reminder_delivery_status" AS ENUM('pending', 'sent', 'failed');--> statement-breakpoint
CREATE TYPE "reminder_status" AS ENUM('upcoming', 'paid', 'dismissed', 'cancelled');--> statement-breakpoint
CREATE TYPE "transaction_kind" AS ENUM('income', 'expense', 'transfer');--> statement-breakpoint
CREATE TYPE "transaction_status" AS ENUM('posted', 'voided');--> statement-breakpoint
CREATE TYPE "wallet_kind" AS ENUM('cash', 'mobile_wallet', 'bank', 'debit_card', 'credit_card', 'savings', 'other');--> statement-breakpoint
CREATE TABLE "attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"object_key" text NOT NULL CONSTRAINT "attachments_object_key_uidx" UNIQUE,
	"original_filename" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" bigint NOT NULL,
	"related_type" text,
	"related_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "attachments_size_nonnegative" CHECK ("size_bytes" >= 0)
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"name" text NOT NULL,
	"kind" "category_kind" NOT NULL,
	"icon_key" text,
	"color_key" text,
	"is_default" boolean DEFAULT false NOT NULL,
	"is_archived" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "investment_movements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"investment_id" uuid NOT NULL,
	"wallet_id" uuid,
	"kind" "investment_movement_kind" NOT NULL,
	"amount_minor" bigint NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"note" text,
	CONSTRAINT "investment_movements_amount_positive" CHECK ("amount_minor" > 0)
);
--> statement-breakpoint
CREATE TABLE "investment_returns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"investment_id" uuid NOT NULL,
	"wallet_id" uuid,
	"kind" "investment_return_kind" NOT NULL,
	"amount_minor" bigint NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"note" text,
	CONSTRAINT "investment_returns_amount_nonzero" CHECK ("amount_minor" <> 0)
);
--> statement-breakpoint
CREATE TABLE "investment_valuations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"investment_id" uuid NOT NULL,
	"value_minor" bigint NOT NULL,
	"valued_at" timestamp with time zone NOT NULL,
	"note" text,
	CONSTRAINT "investment_valuations_value_nonnegative" CHECK ("value_minor" >= 0)
);
--> statement-breakpoint
CREATE TABLE "investments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"name" text NOT NULL,
	"asset_type" "investment_asset_type" NOT NULL,
	"currency" text DEFAULT 'BDT' NOT NULL,
	"opened_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "investments_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "liabilities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"name" text NOT NULL,
	"lender_name" text,
	"kind" "liability_kind" NOT NULL,
	"original_amount_minor" bigint NOT NULL,
	"outstanding_amount_minor" bigint NOT NULL,
	"currency" text DEFAULT 'BDT' NOT NULL,
	"opened_at" timestamp with time zone NOT NULL,
	"due_day" integer,
	"next_due_at" timestamp with time zone,
	"minimum_due_minor" bigint,
	"status" "liability_status" DEFAULT 'active'::"liability_status" NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "liabilities_amounts_nonnegative" CHECK ("original_amount_minor" >= 0 AND "outstanding_amount_minor" >= 0),
	CONSTRAINT "liabilities_due_day_range" CHECK ("due_day" IS NULL OR "due_day" BETWEEN 1 AND 31),
	CONSTRAINT "liabilities_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "liability_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"liability_id" uuid NOT NULL,
	"wallet_id" uuid NOT NULL,
	"amount_minor" bigint NOT NULL,
	"paid_at" timestamp with time zone NOT NULL,
	"note" text,
	"idempotency_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "liability_payments_owner_idempotency_uidx" UNIQUE("owner_id","idempotency_key"),
	CONSTRAINT "liability_payments_amount_positive" CHECK ("amount_minor" > 0)
);
--> statement-breakpoint
CREATE TABLE "notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "reminder_deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"reminder_id" uuid NOT NULL,
	"occurrence_key" text NOT NULL,
	"channel" "reminder_delivery_channel" NOT NULL,
	"status" "reminder_delivery_status" DEFAULT 'pending'::"reminder_delivery_status" NOT NULL,
	"provider_message_id" text,
	"sent_at" timestamp with time zone,
	"error_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reminder_deliveries_occurrence_channel_uidx" UNIQUE("reminder_id","occurrence_key","channel")
);
--> statement-breakpoint
CREATE TABLE "reminders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"title" text NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"amount_minor" bigint,
	"currency" text,
	"related_type" text,
	"related_id" uuid,
	"email_enabled" boolean DEFAULT false NOT NULL,
	"status" "reminder_status" DEFAULT 'upcoming'::"reminder_status" NOT NULL,
	"recurrence_rule" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reminders_amount_nonnegative" CHECK ("amount_minor" IS NULL OR "amount_minor" >= 0),
	CONSTRAINT "reminders_currency_format" CHECK ("currency" IS NULL OR "currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"kind" "transaction_kind" NOT NULL,
	"amount_minor" bigint NOT NULL,
	"currency" text DEFAULT 'BDT' NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"category_id" uuid,
	"wallet_id" uuid,
	"source_wallet_id" uuid,
	"destination_wallet_id" uuid,
	"description" text,
	"note" text,
	"status" "transaction_status" DEFAULT 'posted'::"transaction_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "transactions_amount_positive" CHECK ("amount_minor" > 0),
	CONSTRAINT "transactions_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "transactions_wallet_shape" CHECK (("kind" = 'transfer' AND "wallet_id" IS NULL AND "source_wallet_id" IS NOT NULL AND "destination_wallet_id" IS NOT NULL AND "source_wallet_id" <> "destination_wallet_id" AND "category_id" IS NULL) OR ("kind" <> 'transfer' AND "wallet_id" IS NOT NULL AND "source_wallet_id" IS NULL AND "destination_wallet_id" IS NULL AND "category_id" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "user_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"clerk_user_id" text NOT NULL UNIQUE,
	"display_name" text,
	"email" text,
	"base_currency" text DEFAULT 'BDT' NOT NULL,
	"timezone" text DEFAULT 'Asia/Dhaka' NOT NULL,
	"date_format" text DEFAULT 'DD/MM/YYYY' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_profiles_currency_format" CHECK ("base_currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE TABLE "user_security" (
	"owner_id" text PRIMARY KEY,
	"pin_hash" text NOT NULL,
	"pin_salt" text NOT NULL,
	"pin_hash_algorithm" text NOT NULL,
	"pin_set_at" timestamp with time zone NOT NULL,
	"failed_pin_attempts" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"last_unlocked_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_security_failed_attempts_nonnegative" CHECK ("failed_pin_attempts" >= 0)
);
--> statement-breakpoint
CREATE TABLE "wallet_ledger_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"wallet_id" uuid NOT NULL,
	"transaction_id" uuid,
	"liability_payment_id" uuid,
	"investment_movement_id" uuid,
	"direction" "ledger_direction" NOT NULL,
	"amount_minor" bigint NOT NULL,
	"currency" text DEFAULT 'BDT' NOT NULL,
	"effective_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wallet_ledger_amount_positive" CHECK ("amount_minor" > 0),
	CONSTRAINT "wallet_ledger_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "wallet_ledger_one_source" CHECK (num_nonnulls("transaction_id", "liability_payment_id", "investment_movement_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "wallets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" text NOT NULL,
	"name" text NOT NULL,
	"kind" "wallet_kind" NOT NULL,
	"provider_label" text,
	"currency" text DEFAULT 'BDT' NOT NULL,
	"opening_balance_minor" bigint DEFAULT 0 NOT NULL,
	"is_archived" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wallets_currency_format" CHECK ("currency" ~ '^[A-Z]{3}$')
);
--> statement-breakpoint
CREATE INDEX "attachments_owner_id_idx" ON "attachments" ("owner_id");--> statement-breakpoint
CREATE INDEX "categories_owner_id_idx" ON "categories" ("owner_id");--> statement-breakpoint
CREATE UNIQUE INDEX "categories_owner_name_kind_uidx" ON "categories" ("owner_id","name","kind");--> statement-breakpoint
CREATE INDEX "investment_movements_owner_investment_time_idx" ON "investment_movements" ("owner_id","investment_id","occurred_at");--> statement-breakpoint
CREATE INDEX "investment_returns_owner_investment_time_idx" ON "investment_returns" ("owner_id","investment_id","occurred_at");--> statement-breakpoint
CREATE INDEX "investment_valuations_owner_investment_time_idx" ON "investment_valuations" ("owner_id","investment_id","valued_at");--> statement-breakpoint
CREATE INDEX "investments_owner_id_idx" ON "investments" ("owner_id");--> statement-breakpoint
CREATE INDEX "liabilities_owner_status_idx" ON "liabilities" ("owner_id","status");--> statement-breakpoint
CREATE INDEX "liability_payments_owner_liability_paid_idx" ON "liability_payments" ("owner_id","liability_id","paid_at");--> statement-breakpoint
CREATE INDEX "notes_owner_created_idx" ON "notes" ("owner_id","created_at");--> statement-breakpoint
CREATE INDEX "reminder_deliveries_owner_id_idx" ON "reminder_deliveries" ("owner_id");--> statement-breakpoint
CREATE INDEX "reminders_owner_due_status_idx" ON "reminders" ("owner_id","due_at","status");--> statement-breakpoint
CREATE INDEX "transactions_owner_occurred_idx" ON "transactions" ("owner_id","occurred_at");--> statement-breakpoint
CREATE INDEX "transactions_owner_kind_occurred_idx" ON "transactions" ("owner_id","kind","occurred_at");--> statement-breakpoint
CREATE INDEX "wallet_ledger_owner_wallet_time_idx" ON "wallet_ledger_entries" ("owner_id","wallet_id","effective_at");--> statement-breakpoint
CREATE UNIQUE INDEX "wallet_ledger_transaction_wallet_uidx" ON "wallet_ledger_entries" ("transaction_id","wallet_id") WHERE "transaction_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "wallet_ledger_liability_payment_wallet_uidx" ON "wallet_ledger_entries" ("liability_payment_id","wallet_id") WHERE "liability_payment_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "wallet_ledger_investment_movement_wallet_uidx" ON "wallet_ledger_entries" ("investment_movement_id","wallet_id") WHERE "investment_movement_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "wallets_owner_id_idx" ON "wallets" ("owner_id");--> statement-breakpoint
ALTER TABLE "attachments" ADD CONSTRAINT "attachments_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "investment_movements" ADD CONSTRAINT "investment_movements_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "investment_movements" ADD CONSTRAINT "investment_movements_investment_id_investments_id_fkey" FOREIGN KEY ("investment_id") REFERENCES "investments"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "investment_movements" ADD CONSTRAINT "investment_movements_wallet_id_wallets_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "investment_returns" ADD CONSTRAINT "investment_returns_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "investment_returns" ADD CONSTRAINT "investment_returns_investment_id_investments_id_fkey" FOREIGN KEY ("investment_id") REFERENCES "investments"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "investment_returns" ADD CONSTRAINT "investment_returns_wallet_id_wallets_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "investment_valuations" ADD CONSTRAINT "investment_valuations_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "investment_valuations" ADD CONSTRAINT "investment_valuations_investment_id_investments_id_fkey" FOREIGN KEY ("investment_id") REFERENCES "investments"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "investments" ADD CONSTRAINT "investments_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "liabilities" ADD CONSTRAINT "liabilities_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "liability_payments" ADD CONSTRAINT "liability_payments_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "liability_payments" ADD CONSTRAINT "liability_payments_liability_id_liabilities_id_fkey" FOREIGN KEY ("liability_id") REFERENCES "liabilities"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "liability_payments" ADD CONSTRAINT "liability_payments_wallet_id_wallets_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "reminder_deliveries" ADD CONSTRAINT "reminder_deliveries_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "reminder_deliveries" ADD CONSTRAINT "reminder_deliveries_reminder_id_reminders_id_fkey" FOREIGN KEY ("reminder_id") REFERENCES "reminders"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_category_id_categories_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_wallet_id_wallets_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_source_wallet_id_wallets_id_fkey" FOREIGN KEY ("source_wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_destination_wallet_id_wallets_id_fkey" FOREIGN KEY ("destination_wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "user_security" ADD CONSTRAINT "user_security_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "wallet_ledger_entries" ADD CONSTRAINT "wallet_ledger_entries_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "wallet_ledger_entries" ADD CONSTRAINT "wallet_ledger_entries_wallet_id_wallets_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "wallet_ledger_entries" ADD CONSTRAINT "wallet_ledger_entries_transaction_id_transactions_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "wallet_ledger_entries" ADD CONSTRAINT "wallet_ledger_entries_IHArrdyqC2EP_fkey" FOREIGN KEY ("liability_payment_id") REFERENCES "liability_payments"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "wallet_ledger_entries" ADD CONSTRAINT "wallet_ledger_entries_NJNE0XWZgVIF_fkey" FOREIGN KEY ("investment_movement_id") REFERENCES "investment_movements"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_owner_id_user_profiles_clerk_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user_profiles"("clerk_user_id") ON DELETE RESTRICT;