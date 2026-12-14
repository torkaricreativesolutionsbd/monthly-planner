import {
  bigint,
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

export const walletKind = pgEnum("wallet_kind", ["cash", "mobile_wallet", "bank", "debit_card", "credit_card", "savings", "other"]);
export const categoryKind = pgEnum("category_kind", ["income", "expense"]);
export const transactionKind = pgEnum("transaction_kind", ["income", "expense", "transfer"]);
export const transactionStatus = pgEnum("transaction_status", ["posted", "voided"]);
export const ledgerDirection = pgEnum("ledger_direction", ["credit", "debit"]);
export const liabilityKind = pgEnum("liability_kind", ["loan", "credit_card", "personal_due", "other"]);
export const liabilityStatus = pgEnum("liability_status", ["active", "paid_off", "archived"]);
export const investmentAssetType = pgEnum("investment_asset_type", ["savings", "fixed_deposit", "stock", "fund", "crypto", "property", "other"]);
export const investmentMovementKind = pgEnum("investment_movement_kind", ["contribution", "withdrawal", "fee"]);
export const investmentReturnKind = pgEnum("investment_return_kind", ["dividend", "interest", "realized_gain", "realized_loss", "other"]);
export const reminderStatus = pgEnum("reminder_status", ["upcoming", "paid", "dismissed", "cancelled"]);
export const reminderDeliveryChannel = pgEnum("reminder_delivery_channel", ["email"]);
export const reminderDeliveryStatus = pgEnum("reminder_delivery_status", ["pending", "sent", "failed"]);

export const userProfiles = pgTable("user_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  displayName: text("display_name"),
  email: text("email"),
  baseCurrency: text("base_currency").notNull().default("BDT"),
  timezone: text("timezone").notNull().default("Asia/Dhaka"),
  dateFormat: text("date_format").notNull().default("DD/MM/YYYY"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (table) => [check("user_profiles_currency_format", sql`${table.baseCurrency} ~ '^[A-Z]{3}$'`)]);

export const userSecurity = pgTable("user_security", {
  ownerId: text("owner_id").primaryKey().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  pinHash: text("pin_hash").notNull(),
  pinSalt: text("pin_salt").notNull(),
  pinHashAlgorithm: text("pin_hash_algorithm").notNull(),
  pinSetAt: timestamp("pin_set_at", { withTimezone: true }).notNull(),
  failedPinAttempts: integer("failed_pin_attempts").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lastUnlockedAt: timestamp("last_unlocked_at", { withTimezone: true }),
  updatedAt: updatedAt(),
}, (table) => [check("user_security_failed_attempts_nonnegative", sql`${table.failedPinAttempts} >= 0`)]);

export const wallets = pgTable("wallets", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  name: text("name").notNull(),
  kind: walletKind("kind").notNull(),
  providerLabel: text("provider_label"),
  currency: text("currency").notNull().default("BDT"),
  openingBalanceMinor: bigint("opening_balance_minor", { mode: "bigint" }).notNull().default(sql`0`),
  isArchived: boolean("is_archived").notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (table) => [index("wallets_owner_id_idx").on(table.ownerId), check("wallets_currency_format", sql`${table.currency} ~ '^[A-Z]{3}$'`)]);

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  name: text("name").notNull(),
  kind: categoryKind("kind").notNull(),
  iconKey: text("icon_key"),
  colorKey: text("color_key"),
  isDefault: boolean("is_default").notNull().default(false),
  isArchived: boolean("is_archived").notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (table) => [index("categories_owner_id_idx").on(table.ownerId), uniqueIndex("categories_owner_name_kind_uidx").on(table.ownerId, table.name, table.kind)]);

export const liabilities = pgTable("liabilities", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  name: text("name").notNull(),
  lenderName: text("lender_name"),
  kind: liabilityKind("kind").notNull(),
  originalAmountMinor: bigint("original_amount_minor", { mode: "bigint" }).notNull(),
  outstandingAmountMinor: bigint("outstanding_amount_minor", { mode: "bigint" }).notNull(),
  currency: text("currency").notNull().default("BDT"),
  openedAt: timestamp("opened_at", { withTimezone: true }).notNull(),
  dueDay: integer("due_day"),
  nextDueAt: timestamp("next_due_at", { withTimezone: true }),
  minimumDueMinor: bigint("minimum_due_minor", { mode: "bigint" }),
  status: liabilityStatus("status").notNull().default("active"),
  note: text("note"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (table) => [index("liabilities_owner_status_idx").on(table.ownerId, table.status), check("liabilities_amounts_nonnegative", sql`${table.originalAmountMinor} >= 0 AND ${table.outstandingAmountMinor} >= 0`), check("liabilities_due_day_range", sql`${table.dueDay} IS NULL OR ${table.dueDay} BETWEEN 1 AND 31`), check("liabilities_currency_format", sql`${table.currency} ~ '^[A-Z]{3}$'`)]);

export const investments = pgTable("investments", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  name: text("name").notNull(),
  assetType: investmentAssetType("asset_type").notNull(),
  currency: text("currency").notNull().default("BDT"),
  openedAt: timestamp("opened_at", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("active"),
  note: text("note"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (table) => [index("investments_owner_id_idx").on(table.ownerId), check("investments_currency_format", sql`${table.currency} ~ '^[A-Z]{3}$'`)]);

export const transactions = pgTable("transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  kind: transactionKind("kind").notNull(),
  amountMinor: bigint("amount_minor", { mode: "bigint" }).notNull(),
  currency: text("currency").notNull().default("BDT"),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
  categoryId: uuid("category_id").references(() => categories.id, { onDelete: "restrict" }),
  walletId: uuid("wallet_id").references(() => wallets.id, { onDelete: "restrict" }),
  sourceWalletId: uuid("source_wallet_id").references(() => wallets.id, { onDelete: "restrict" }),
  destinationWalletId: uuid("destination_wallet_id").references(() => wallets.id, { onDelete: "restrict" }),
  description: text("description"),
  note: text("note"),
  status: transactionStatus("status").notNull().default("posted"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
}, (table) => [
  index("transactions_owner_occurred_idx").on(table.ownerId, table.occurredAt),
  index("transactions_owner_kind_occurred_idx").on(table.ownerId, table.kind, table.occurredAt),
  check("transactions_amount_positive", sql`${table.amountMinor} > 0`),
  check("transactions_currency_format", sql`${table.currency} ~ '^[A-Z]{3}$'`),
  check("transactions_wallet_shape", sql`(${table.kind} = 'transfer' AND ${table.walletId} IS NULL AND ${table.sourceWalletId} IS NOT NULL AND ${table.destinationWalletId} IS NOT NULL AND ${table.sourceWalletId} <> ${table.destinationWalletId} AND ${table.categoryId} IS NULL) OR (${table.kind} <> 'transfer' AND ${table.walletId} IS NOT NULL AND ${table.sourceWalletId} IS NULL AND ${table.destinationWalletId} IS NULL AND ${table.categoryId} IS NOT NULL)`),
]);

export const liabilityPayments = pgTable("liability_payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  liabilityId: uuid("liability_id").notNull().references(() => liabilities.id, { onDelete: "restrict" }),
  walletId: uuid("wallet_id").notNull().references(() => wallets.id, { onDelete: "restrict" }),
  amountMinor: bigint("amount_minor", { mode: "bigint" }).notNull(),
  paidAt: timestamp("paid_at", { withTimezone: true }).notNull(),
  note: text("note"),
  idempotencyKey: text("idempotency_key").notNull(),
  createdAt: createdAt(),
}, (table) => [index("liability_payments_owner_liability_paid_idx").on(table.ownerId, table.liabilityId, table.paidAt), unique("liability_payments_owner_idempotency_uidx").on(table.ownerId, table.idempotencyKey), check("liability_payments_amount_positive", sql`${table.amountMinor} > 0`)]);

export const investmentMovements = pgTable("investment_movements", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  investmentId: uuid("investment_id").notNull().references(() => investments.id, { onDelete: "restrict" }),
  walletId: uuid("wallet_id").references(() => wallets.id, { onDelete: "restrict" }),
  kind: investmentMovementKind("kind").notNull(),
  amountMinor: bigint("amount_minor", { mode: "bigint" }).notNull(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
  note: text("note"),
}, (table) => [index("investment_movements_owner_investment_time_idx").on(table.ownerId, table.investmentId, table.occurredAt), check("investment_movements_amount_positive", sql`${table.amountMinor} > 0`)]);

export const investmentReturns = pgTable("investment_returns", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  investmentId: uuid("investment_id").notNull().references(() => investments.id, { onDelete: "restrict" }),
  walletId: uuid("wallet_id").references(() => wallets.id, { onDelete: "restrict" }),
  kind: investmentReturnKind("kind").notNull(),
  amountMinor: bigint("amount_minor", { mode: "bigint" }).notNull(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
  note: text("note"),
}, (table) => [index("investment_returns_owner_investment_time_idx").on(table.ownerId, table.investmentId, table.occurredAt), check("investment_returns_amount_nonzero", sql`${table.amountMinor} <> 0`)]);

export const investmentValuations = pgTable("investment_valuations", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  investmentId: uuid("investment_id").notNull().references(() => investments.id, { onDelete: "restrict" }),
  valueMinor: bigint("value_minor", { mode: "bigint" }).notNull(),
  valuedAt: timestamp("valued_at", { withTimezone: true }).notNull(),
  note: text("note"),
}, (table) => [index("investment_valuations_owner_investment_time_idx").on(table.ownerId, table.investmentId, table.valuedAt), check("investment_valuations_value_nonnegative", sql`${table.valueMinor} >= 0`)]);

export const walletLedgerEntries = pgTable("wallet_ledger_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  walletId: uuid("wallet_id").notNull().references(() => wallets.id, { onDelete: "restrict" }),
  transactionId: uuid("transaction_id").references(() => transactions.id, { onDelete: "restrict" }),
  liabilityPaymentId: uuid("liability_payment_id").references(() => liabilityPayments.id, { onDelete: "restrict" }),
  investmentMovementId: uuid("investment_movement_id").references(() => investmentMovements.id, { onDelete: "restrict" }),
  direction: ledgerDirection("direction").notNull(),
  amountMinor: bigint("amount_minor", { mode: "bigint" }).notNull(),
  currency: text("currency").notNull().default("BDT"),
  effectiveAt: timestamp("effective_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
}, (table) => [
  index("wallet_ledger_owner_wallet_time_idx").on(table.ownerId, table.walletId, table.effectiveAt),
  uniqueIndex("wallet_ledger_transaction_wallet_uidx").on(table.transactionId, table.walletId).where(sql`${table.transactionId} IS NOT NULL`),
  uniqueIndex("wallet_ledger_liability_payment_wallet_uidx").on(table.liabilityPaymentId, table.walletId).where(sql`${table.liabilityPaymentId} IS NOT NULL`),
  uniqueIndex("wallet_ledger_investment_movement_wallet_uidx").on(table.investmentMovementId, table.walletId).where(sql`${table.investmentMovementId} IS NOT NULL`),
  check("wallet_ledger_amount_positive", sql`${table.amountMinor} > 0`),
  check("wallet_ledger_currency_format", sql`${table.currency} ~ '^[A-Z]{3}$'`),
  check("wallet_ledger_one_source", sql`num_nonnulls(${table.transactionId}, ${table.liabilityPaymentId}, ${table.investmentMovementId}) = 1`),
]);

export const reminders = pgTable("reminders", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  title: text("title").notNull(),
  dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
  amountMinor: bigint("amount_minor", { mode: "bigint" }),
  currency: text("currency"),
  relatedType: text("related_type"),
  relatedId: uuid("related_id"),
  emailEnabled: boolean("email_enabled").notNull().default(false),
  status: reminderStatus("status").notNull().default("upcoming"),
  recurrenceRule: text("recurrence_rule"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (table) => [index("reminders_owner_due_status_idx").on(table.ownerId, table.dueAt, table.status), check("reminders_amount_nonnegative", sql`${table.amountMinor} IS NULL OR ${table.amountMinor} >= 0`), check("reminders_currency_format", sql`${table.currency} IS NULL OR ${table.currency} ~ '^[A-Z]{3}$'`)]);

export const reminderDeliveries = pgTable("reminder_deliveries", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  reminderId: uuid("reminder_id").notNull().references(() => reminders.id, { onDelete: "restrict" }),
  occurrenceKey: text("occurrence_key").notNull(),
  channel: reminderDeliveryChannel("channel").notNull(),
  status: reminderDeliveryStatus("status").notNull().default("pending"),
  providerMessageId: text("provider_message_id"),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  errorCode: text("error_code"),
  createdAt: createdAt(),
}, (table) => [unique("reminder_deliveries_occurrence_channel_uidx").on(table.reminderId, table.occurrenceKey, table.channel), index("reminder_deliveries_owner_id_idx").on(table.ownerId)]);

export const attachments = pgTable("attachments", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  objectKey: text("object_key").notNull(),
  originalFilename: text("original_filename").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: bigint("size_bytes", { mode: "bigint" }).notNull(),
  relatedType: text("related_type"),
  relatedId: uuid("related_id"),
  createdAt: createdAt(),
}, (table) => [unique("attachments_object_key_uidx").on(table.objectKey), index("attachments_owner_id_idx").on(table.ownerId), check("attachments_size_nonnegative", sql`${table.sizeBytes} >= 0`)]);

export const notes = pgTable("notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => userProfiles.clerkUserId, { onDelete: "restrict" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
}, (table) => [index("notes_owner_created_idx").on(table.ownerId, table.createdAt)]);
