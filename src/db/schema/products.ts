import { sql } from "drizzle-orm";
import {
	boolean,
	index,
	integer,
	pgTable,
	primaryKey,
	text,
	timestamp,
	unique,
	uuid,
} from "drizzle-orm/pg-core";
import { productKind, storageLocation } from "./enums.ts";
import { households, profiles } from "./household.ts";

export const products = pgTable(
	"products",
	{
		id: uuid().primaryKey().defaultRandom(),
		/** NULL means the global seed catalog, readable by every household. */
		householdId: uuid().references(() => households.id, {
			onDelete: "cascade",
		}),
		name: text().notNull(),
		nameNorm: text().notNull().generatedAlwaysAs(sql`norm(name)`),
		kind: productKind().notNull().default("food"),
		/** System taxonomy: dairy, produce, baking, surfactant… */
		category: text(),
		/** Salt, oil, pepper. Treated as present unless explicitly marked out — D6. */
		isStaple: boolean().notNull().default(false),
		brand: text(),
		imageUrl: text(),
		defaultUnit: text(),
		defaultLocation: storageLocation(),
		/** Shelf life in days, used to derive `expiresAt` in the service layer. */
		shelfLifePantry: integer(),
		shelfLifeFridge: integer(),
		shelfLifeFreezer: integer(),
		shelfLifeOpened: integer(),
		createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		index("products_name_norm_trgm_idx").using(
			"gin",
			t.nameNorm.op("gin_trgm_ops"),
		),
		// nullsNotDistinct so the global catalog (householdId IS NULL) dedupes too.
		unique("products_household_name_norm_key")
			.on(t.householdId, t.nameNorm)
			.nullsNotDistinct(),
		index("products_household_idx").on(t.householdId),
	],
);

export const productAliases = pgTable(
	"product_aliases",
	{
		id: uuid().primaryKey().defaultRandom(),
		/**
		 * NULL means a seeded alias every household can match on. A value means a
		 * household taught it: confirming "spaghettis -> Spaghetti" must not change
		 * what anyone else's search finds.
		 */
		householdId: uuid().references(() => households.id, {
			onDelete: "cascade",
		}),
		productId: uuid()
			.notNull()
			.references(() => products.id, { onDelete: "cascade" }),
		alias: text().notNull(),
		aliasNorm: text().notNull().generatedAlwaysAs(sql`norm(alias)`),
		lang: text().notNull().default("en"),
		createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		// nullsNotDistinct so the seeded (household-less) aliases dedupe too.
		unique("product_aliases_household_product_norm_key")
			.on(t.householdId, t.productId, t.aliasNorm)
			.nullsNotDistinct(),
		index("product_aliases_norm_trgm_idx").using(
			"gin",
			t.aliasNorm.op("gin_trgm_ops"),
		),
		index("product_aliases_household_idx").on(t.householdId),
	],
);

export const productShares = pgTable(
	"product_shares",
	{
		productId: uuid()
			.notNull()
			.references(() => products.id, { onDelete: "cascade" }),
		householdId: uuid()
			.notNull()
			.references(() => households.id, { onDelete: "cascade" }),
		sharedBy: uuid().references(() => profiles.id, { onDelete: "set null" }),
		sharedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		primaryKey({ columns: [t.productId, t.householdId] }),
		index("product_shares_household_idx").on(t.householdId),
	],
);

export type Product = typeof products.$inferSelect;
export type ProductAlias = typeof productAliases.$inferSelect;
export type ProductShare = typeof productShares.$inferSelect;
export type ProductKind = (typeof productKind.enumValues)[number];
export type StorageLocation = (typeof storageLocation.enumValues)[number];
