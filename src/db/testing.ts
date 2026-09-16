import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createDb, type Db } from "./client";

/**
 * Database tests are opt-in: set `TEST_DATABASE_URL` to a **throwaway** Postgres
 * and they run, otherwise they skip. No Docker, no container orchestration —
 * `pnpm test` stays a one-second command with no infrastructure behind it.
 *
 * The suite truncates every table, so never point this at a database with data
 * you want to keep.
 */
export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

export async function prepareTestDatabase(): Promise<Db> {
	if (!TEST_DATABASE_URL) throw new Error("TEST_DATABASE_URL is not set");
	const db = createDb(TEST_DATABASE_URL);
	await migrate(db, { migrationsFolder: "src/db/migrations" });
	return db;
}

/** Truncates every table between tests, leaving the schema in place. */
export async function resetDatabase(db: Db): Promise<void> {
	await db.$client`
		truncate table
			consumption_log, shopping_items, recipe_ingredients, recipes,
			collection_products, collections, pantry_items, product_aliases,
			products, household_invites, household_members, households, profiles
		restart identity cascade
	`;
}
