import { sql } from "drizzle-orm";
import {
	index,
	jsonb,
	pgTable,
	primaryKey,
	smallint,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";
import { households, profiles } from "./household";
import { products } from "./products";
import { recipes } from "./recipes";

/** Household-defined groupings. Distinct from `products.category` (system taxonomy). */
export const collections = pgTable(
	"collections",
	{
		id: uuid().primaryKey().defaultRandom(),
		householdId: uuid()
			.notNull()
			.references(() => households.id, { onDelete: "cascade" }),
		name: text().notNull(),
		/** Reserved for smart collections (saved filters) — backlog, not built. */
		filter: jsonb(),
		position: smallint().notNull().default(0),
		createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		uniqueIndex("collections_household_name_norm_key").on(
			t.householdId,
			sql`norm(${t.name})`,
		),
	],
);

export const collectionProducts = pgTable(
	"collection_products",
	{
		collectionId: uuid()
			.notNull()
			.references(() => collections.id, { onDelete: "cascade" }),
		productId: uuid()
			.notNull()
			.references(() => products.id, { onDelete: "cascade" }),
		position: smallint().notNull().default(0),
		addedBy: uuid().references(() => profiles.id, { onDelete: "set null" }),
		addedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		primaryKey({ columns: [t.collectionId, t.productId] }),
		index("collection_products_product_idx").on(t.productId),
	],
);

export const collectionRecipes = pgTable(
	"collection_recipes",
	{
		collectionId: uuid()
			.notNull()
			.references(() => collections.id, { onDelete: "cascade" }),
		recipeId: uuid()
			.notNull()
			.references(() => recipes.id, { onDelete: "cascade" }),
		position: smallint().notNull().default(0),
		addedBy: uuid().references(() => profiles.id, { onDelete: "set null" }),
		addedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		primaryKey({ columns: [t.collectionId, t.recipeId] }),
		index("collection_recipes_recipe_idx").on(t.recipeId),
	],
);

export type Collection = typeof collections.$inferSelect;
export type CollectionProduct = typeof collectionProducts.$inferSelect;
export type CollectionRecipe = typeof collectionRecipes.$inferSelect;
