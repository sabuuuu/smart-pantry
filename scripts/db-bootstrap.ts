import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { bootstrapDatabase } from "../src/db/bootstrap.ts";
import { getEnv } from "../src/env.ts";

/**
 * DDL runs over the direct (session) connection, never the transaction pooler —
 * same rule as migrations.
 */
const client = postgres(getEnv().DATABASE_URL_UNPOOLED, { max: 1 });

try {
	await bootstrapDatabase(drizzle(client));
	console.log("Bootstrap complete: pg_trgm, unaccent, norm().");
} finally {
	await client.end();
}
