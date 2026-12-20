import { and, eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { productAliases, products } from "../src/db/schema/products.ts";
import { ALL_MANUFACTURERS, ALL_SEED_PRODUCTS } from "../src/db/seeds/index.ts";
import { getEnv } from "../src/env.ts";

const client = postgres(getEnv().DATABASE_URL_UNPOOLED, { max: 1 });
const db = drizzle(client, { casing: "snake_case" });

async function seed() {
	console.log(
		`Starting catalog seed with ${ALL_MANUFACTURERS.length} manufacturers...`,
	);

	let productCount = 0;
	let aliasCount = 0;

	for (const seedItem of ALL_SEED_PRODUCTS) {
		// 1. Insert product (idempotent via onConflictDoNothing on householdId + nameNorm)
		await db
			.insert(products)
			.values({
				householdId: null,
				name: seedItem.name,
				brand: seedItem.brand ?? null,
				kind: seedItem.kind,
				category: seedItem.category,
				isStaple: seedItem.isStaple ?? false,
				defaultLocation: seedItem.defaultLocation ?? null,
				defaultUnit: seedItem.defaultUnit ?? null,
				shelfLifePantry: seedItem.shelfLifePantry ?? null,
				shelfLifeFridge: seedItem.shelfLifeFridge ?? null,
				shelfLifeFreezer: seedItem.shelfLifeFreezer ?? null,
				shelfLifeOpened: seedItem.shelfLifeOpened ?? null,
			})
			.onConflictDoNothing();

		// 2. Fetch the product ID to attach aliases
		const [existing] = await db
			.select({ id: products.id })
			.from(products)
			.where(
				and(isNull(products.householdId), eq(products.name, seedItem.name)),
			)
			.limit(1);

		if (!existing) continue;
		productCount++;

		// 3. Insert aliases idempotently
		for (const aliasItem of seedItem.aliases ?? []) {
			await db
				.insert(productAliases)
				.values({
					// Seeded aliases are global: null household, matchable by everyone.
					householdId: null,
					productId: existing.id,
					alias: aliasItem.alias,
					lang: aliasItem.lang ?? "fr",
				})
				.onConflictDoNothing();
			aliasCount++;
		}
	}

	console.log(
		`Seed complete: ${productCount} global products and ${aliasCount} aliases verified.`,
	);
}

try {
	await seed();
} finally {
	await client.end();
}
