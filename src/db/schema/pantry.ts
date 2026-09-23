import { sql } from "drizzle-orm";
import {
	date,
	index,
	numeric,
	pgTable,
	text,
	timestamp,
	unique,
	uuid,
} from "drizzle-orm/pg-core";
import { stockStatus, storageLocation } from "./enums";
import { households } from "./household";
import { products } from "./products";

/** What is in the house *now*. One row per product per place — re-buying updates. */
export const pantryItems = pgTable(
	"pantry_items",
	{
		id: uuid().primaryKey().defaultRandom(),
		householdId: uuid()
			.notNull()
			.references(() => households.id, { onDelete: "cascade" }),
		productId: uuid()
			.notNull()
			.references(() => products.id, { onDelete: "cascade" }),
		location: storageLocation().notNull().default("pantry"),
		status: stockStatus().notNull().default("in_stock"),
		/** Optional by design — D5. Nobody logs "180 g of rice left". */
		quantity: numeric({ precision: 10, scale: 2 }),
		unit: text(),
		openedAt: date(),
		/** Derived from the product's shelf life in the service layer, overridable. */
		expiresAt: date(),
		/**
		 * The expiry this item had before it was opened.
		 *
		 * Opening only ever shortens `expiresAt`, so the sealed date is gone once
		 * it is applied. Un-opening a misclick has to put something back, and
		 * recomputing it would quietly discard a date the user typed themselves.
		 * Null whenever the item is not open.
		 */
		sealedExpiresAt: date(),
		barcode: text(),
		note: text(),
		createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		unique("pantry_items_household_product_location_key").on(
			t.householdId,
			t.productId,
			t.location,
		),
		index("pantry_items_household_idx").on(t.householdId),
		// Powers the expiry nudge without scanning consumed rows.
		index("pantry_items_expiry_idx")
			.on(t.householdId, t.expiresAt)
			.where(sql`status <> 'out'`),
	],
);

export type PantryItem = typeof pantryItems.$inferSelect;
export type NewPantryItem = typeof pantryItems.$inferInsert;
export type StockStatus = (typeof stockStatus.enumValues)[number];
