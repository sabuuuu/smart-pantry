import { sql } from "drizzle-orm";
import {
	boolean,
	check,
	index,
	numeric,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { consumptionEvent, shoppingReason } from "./enums";
import { households, profiles } from "./household";
import { products } from "./products";
import { recipes } from "./recipes";

export const shoppingItems = pgTable(
	"shopping_items",
	{
		id: uuid().primaryKey().defaultRandom(),
		householdId: uuid()
			.notNull()
			.references(() => households.id, { onDelete: "cascade" }),
		/** Either a catalog product or free text — never neither. */
		productId: uuid().references(() => products.id, { onDelete: "cascade" }),
		label: text(),
		reason: shoppingReason().notNull().default("manual"),
		sourceRecipeId: uuid().references(() => recipes.id, {
			onDelete: "set null",
		}),
		quantity: numeric({ precision: 10, scale: 2 }),
		unit: text(),
		isChecked: boolean().notNull().default(false),
		addedBy: uuid().references(() => profiles.id, { onDelete: "set null" }),
		checkedBy: uuid().references(() => profiles.id, { onDelete: "set null" }),
		checkedAt: timestamp({ withTimezone: true }),
		createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		check(
			"shopping_items_product_or_label",
			sql`${t.productId} is not null or ${t.label} is not null`,
		),
		index("shopping_items_household_checked_idx").on(
			t.householdId,
			t.isChecked,
		),
	],
);

/** Powers "you finish milk every ~6 days" and waste stats. Append-only. */
export const consumptionLog = pgTable(
	"consumption_log",
	{
		id: uuid().primaryKey().defaultRandom(),
		householdId: uuid()
			.notNull()
			.references(() => households.id, { onDelete: "cascade" }),
		productId: uuid()
			.notNull()
			.references(() => products.id, { onDelete: "cascade" }),
		event: consumptionEvent().notNull(),
		userId: uuid().references(() => profiles.id, { onDelete: "set null" }),
		quantity: numeric({ precision: 10, scale: 2 }),
		unit: text(),
		occurredAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		index("consumption_log_household_product_idx").on(
			t.householdId,
			t.productId,
			t.occurredAt,
		),
	],
);

export type ShoppingItem = typeof shoppingItems.$inferSelect;
export type ConsumptionLogEntry = typeof consumptionLog.$inferSelect;
