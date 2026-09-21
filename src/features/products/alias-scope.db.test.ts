import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "~/db/client";
import { productAliases, products } from "~/db/schema";
import {
	prepareTestDatabase,
	resetDatabase,
	TEST_DATABASE_URL,
} from "~/db/testing";
import { upsertProfile } from "~/features/auth/db/profile-queries";
import { createHousehold } from "~/features/household/services/household-service";
import type { Ctx } from "~/features/household/types";
import { findProductsByQuery, insertProductAlias } from "./db/product-queries";

/**
 * A learned alias is a search synonym. If it leaks between households, one
 * person's mapping silently changes what another person's search returns —
 * and nothing errors, so nobody finds out.
 */
describe.skipIf(!TEST_DATABASE_URL)("product alias scoping", () => {
	let db: Db;
	let alice: Ctx;
	let bob: Ctx;
	let globalProductId: string;

	beforeAll(async () => {
		db = await prepareTestDatabase();
	}, 60_000);

	afterAll(async () => {
		await resetDatabase(db);
		await db.$client.end();
	});

	beforeEach(async () => {
		await resetDatabase(db);

		const [aliceId, bobId] = [randomUUID(), randomUUID()];
		for (const id of [aliceId, bobId]) {
			await upsertProfile({ id, displayName: null, locale: "en" }, db);
		}
		alice = await createHousehold(aliceId, { name: "Alice", locale: "en" }, db);
		bob = await createHousehold(bobId, { name: "Bob", locale: "en" }, db);

		// A seed-catalog product: no household, visible to everyone.
		const [seeded] = await db
			.insert(products)
			.values({ householdId: null, name: "Spaghetti", kind: "food" })
			.returning();
		if (!seeded) throw new Error("seed product insert failed");
		globalProductId = seeded.id;
	});

	it("stamps a learned alias with the household that confirmed it", async () => {
		await insertProductAlias(alice, globalProductId, "spaghettis", "fr", db);

		const rows = await db
			.select()
			.from(productAliases)
			.where(eq(productAliases.productId, globalProductId));

		expect(rows).toHaveLength(1);
		expect(rows[0]?.householdId).toBe(alice.householdId);
	});

	it("does not let one household's alias match another's search", async () => {
		await insertProductAlias(alice, globalProductId, "zzqqx", "fr", db);

		const forAlice = await findProductsByQuery(alice, "zzqqx", {
			executor: db,
		});
		expect(forAlice.map((p) => p.id)).toContain(globalProductId);

		const forBob = await findProductsByQuery(bob, "zzqqx", { executor: db });
		expect(forBob.map((p) => p.id)).not.toContain(globalProductId);
	});

	it("still matches seeded aliases for every household", async () => {
		await db.insert(productAliases).values({
			householdId: null,
			productId: globalProductId,
			alias: "zzqqx",
			lang: "fr",
		});

		for (const ctx of [alice, bob]) {
			const found = await findProductsByQuery(ctx, "zzqqx", { executor: db });
			expect(found.map((p) => p.id)).toContain(globalProductId);
		}
	});

	it("lets two households learn the same alias independently", async () => {
		await insertProductAlias(alice, globalProductId, "spaghettis", "fr", db);
		await insertProductAlias(bob, globalProductId, "spaghettis", "fr", db);

		const rows = await db
			.select()
			.from(productAliases)
			.where(eq(productAliases.productId, globalProductId));

		// Unique is (household, product, aliasNorm), so both rows coexist.
		expect(rows).toHaveLength(2);
		expect(new Set(rows.map((r) => r.householdId))).toEqual(
			new Set([alice.householdId, bob.householdId]),
		);
	});
});
