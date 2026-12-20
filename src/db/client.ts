import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getEnv } from "~/env";
import * as schema from "./schema";

export function createDb(url: string) {
	// `prepare: false` is required for PgBouncer transaction pooling (Neon `-pooler`).
	return drizzle(postgres(url, { prepare: false }), {
		schema,
		casing: "snake_case",
	});
}

export type Db = ReturnType<typeof createDb>;

type Transaction = Parameters<Parameters<Db["transaction"]>[0]>[0];

/**
 * Anything a query can run against. Query functions take one so they compose
 * inside a transaction without knowing they are in one.
 */
export type Executor = Db | Transaction;

let instance: Db | undefined;

export function getDb(): Db {
	instance ??= createDb(getEnv().DATABASE_URL);
	return instance;
}
