import {
	boolean,
	date,
	index,
	numeric,
	pgTable,
	smallint,
	text,
	timestamp,
	unique,
	uuid,
} from "drizzle-orm/pg-core";
import { households, profiles } from "./household";
import { products } from "./products";

export const recipes = pgTable(
	"recipes",
	{
		id: uuid().primaryKey().defaultRandom(),
		householdId: uuid()
			.notNull()
			.references(() => households.id, { onDelete: "cascade" }),
		title: text().notNull(),
		sourceUrl: text(),
		/** Kept so ingredients can be re-parsed when the mapper improves. */
		rawText: text(),
		instructions: text(),
		servings: smallint(),
		prepMinutes: smallint(),
		isFavourite: boolean().notNull().default(false),
		createdBy: uuid().references(() => profiles.id, { onDelete: "set null" }),
		createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		// The tonight screen sorts favourites first within a household.
		index("recipes_household_favourite_idx").on(t.householdId, t.isFavourite),
	],
);

export const recipeIngredients = pgTable(
	"recipe_ingredients",
	{
		id: uuid().primaryKey().defaultRandom(),
		recipeId: uuid()
			.notNull()
			.references(() => recipes.id, { onDelete: "cascade" }),
		/** As written: "2 gousses d'ail". Never discarded. */
		rawText: text().notNull(),
		/** NULL means unmapped — yields an `unknown` verdict, never `missing`. */
		productId: uuid().references(() => products.id, { onDelete: "set null" }),
		quantity: numeric({ precision: 10, scale: 2 }),
		unit: text(),
		optional: boolean().notNull().default(false),
		position: smallint().notNull().default(0),
	},
	(t) => [
		index("recipe_ingredients_recipe_idx").on(t.recipeId),
		index("recipe_ingredients_product_idx").on(t.productId),
	],
);

export type Recipe = typeof recipes.$inferSelect;
export type RecipeIngredient = typeof recipeIngredients.$inferSelect;

export const mealPlans = pgTable(
	"meal_plans",
	{
		id: uuid().primaryKey().defaultRandom(),
		householdId: uuid()
			.notNull()
			.references(() => households.id, { onDelete: "cascade" }),
		plannedDate: date().notNull(),
		recipeId: uuid()
			.notNull()
			.references(() => recipes.id, { onDelete: "cascade" }),
		createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		unique("meal_plans_household_date_recipe_key").on(
			t.householdId,
			t.plannedDate,
			t.recipeId,
		),
		index("meal_plans_household_date_idx").on(t.householdId, t.plannedDate),
	],
);

export type MealPlan = typeof mealPlans.$inferSelect;
