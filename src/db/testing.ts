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

/** Hosts a throwaway database realistically lives on. */
const LOCAL_HOSTS = new Set([
	"localhost",
	"127.0.0.1",
	"::1",
	"host.docker.internal",
	"postgres",
	"db",
]);

/**
 * Refuses to run against anything that is not obviously disposable.
 *
 * `resetDatabase` truncates every table. Pointing `TEST_DATABASE_URL` at a
 * hosted database — easy to do, since `DATABASE_URL_UNPOOLED` is sitting right there in
 * `.env` — destroys the household, the pantry and the seeded catalog on the
 * next run. That has already happened once.
 *
 * A positive rule rather than a blocklist: comparing against the app's own URLs
 * cannot work, because Vitest does not load `.env`, so there is nothing to
 * compare against. Set `TEST_DATABASE_ALLOW_REMOTE=1` to override deliberately.
 */
function assertThrowawayDatabase(url: string): void {
	if (process.env.TEST_DATABASE_ALLOW_REMOTE === "1") return;

	let host: string;
	try {
		host = new URL(url).hostname;
	} catch {
		throw new Error(`TEST_DATABASE_URL is not a valid URL: ${url}`);
	}

	if (!LOCAL_HOSTS.has(host)) {
		throw new Error(
			`Refusing to run database tests against "${host}". The suite truncates ` +
				"every table. Point TEST_DATABASE_URL at a local throwaway Postgres, " +
				"or set TEST_DATABASE_ALLOW_REMOTE=1 if you are certain it is disposable.",
		);
	}
}

export async function prepareTestDatabase(): Promise<Db> {
	if (!TEST_DATABASE_URL) throw new Error("TEST_DATABASE_URL is not set");
	assertThrowawayDatabase(TEST_DATABASE_URL);
	const db = createDb(TEST_DATABASE_URL);
	await migrate(db, { migrationsFolder: "src/db/migrations" });
	return db;
}

/** Truncates every table between tests, leaving the schema in place. */
export async function resetDatabase(db: Db): Promise<void> {
	await db.$client`
		truncate table
			consumption_log, shopping_items, recipe_ingredients, recipes,
			collection_recipes, collection_products, collections, pantry_items, product_aliases,
			products, product_shares, household_invites, household_members, households, profiles
		restart identity cascade
	`;
}
