import { and, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { collectionProducts, collections } from "~/db/schema";
import type { Ctx } from "~/features/household/server";

export function insertCollections(
	ctx: Ctx,
	names: readonly string[],
	exec: Executor = getDb(),
) {
	return exec
		.insert(collections)
		.values(
			names.map((name, position) => ({
				householdId: ctx.householdId,
				name,
				position,
			})),
		)
		.returning();
}

export async function insertCollection(
	ctx: Ctx,
	name: string,
	exec: Executor = getDb(),
) {
	const [created] = await exec
		.insert(collections)
		.values({
			householdId: ctx.householdId,
			name,
		})
		.returning({
			id: collections.id,
			householdId: collections.householdId,
			name: collections.name,
			position: collections.position,
			createdAt: collections.createdAt,
		});

	if (!created) {
		throw new Error("Failed to create collection");
	}

	return created;
}

export function findCollections(ctx: Ctx, exec: Executor = getDb()) {
	return exec
		.select({
			id: collections.id,
			householdId: collections.householdId,
			name: collections.name,
			position: collections.position,
			createdAt: collections.createdAt,
		})
		.from(collections)
		.where(eq(collections.householdId, ctx.householdId))
		.orderBy(collections.position);
}

export async function updateCollection(
	ctx: Ctx,
	collectionId: string,
	name: string,
	exec: Executor = getDb(),
) {
	const [updated] = await exec
		.update(collections)
		.set({ name })
		.where(
			and(
				eq(collections.id, collectionId),
				eq(collections.householdId, ctx.householdId),
			),
		)
		.returning({
			id: collections.id,
			householdId: collections.householdId,
			name: collections.name,
			position: collections.position,
			createdAt: collections.createdAt,
		});

	return updated ?? null;
}

export async function deleteCollection(
	ctx: Ctx,
	collectionId: string,
	exec: Executor = getDb(),
): Promise<boolean> {
	const deleted = await exec
		.delete(collections)
		.where(
			and(
				eq(collections.id, collectionId),
				eq(collections.householdId, ctx.householdId),
			),
		)
		.returning({ id: collections.id });

	return deleted.length > 0;
}

export async function assignProductToCollection(
	ctx: Ctx,
	collectionId: string,
	productId: string,
	exec: Executor = getDb(),
) {
	const [coll] = await exec
		.select({ id: collections.id })
		.from(collections)
		.where(
			and(
				eq(collections.id, collectionId),
				eq(collections.householdId, ctx.householdId),
			),
		)
		.limit(1);

	if (!coll) {
		throw new Error("Collection not found in household");
	}

	return exec
		.insert(collectionProducts)
		.values({
			collectionId,
			productId,
			addedBy: ctx.userId ?? null,
		})
		.onConflictDoNothing()
		.returning();
}

export async function removeProductFromCollection(
	ctx: Ctx,
	collectionId: string,
	productId: string,
	exec: Executor = getDb(),
) {
	const [coll] = await exec
		.select({ id: collections.id })
		.from(collections)
		.where(
			and(
				eq(collections.id, collectionId),
				eq(collections.householdId, ctx.householdId),
			),
		)
		.limit(1);

	if (!coll) {
		throw new Error("Collection not found in household");
	}

	return exec
		.delete(collectionProducts)
		.where(
			and(
				eq(collectionProducts.collectionId, collectionId),
				eq(collectionProducts.productId, productId),
			),
		)
		.returning();
}

export async function findCollectionsForProduct(
	ctx: Ctx,
	productId: string,
	exec: Executor = getDb(),
) {
	return exec
		.select({
			id: collections.id,
			name: collections.name,
		})
		.from(collections)
		.innerJoin(
			collectionProducts,
			eq(collectionProducts.collectionId, collections.id),
		)
		.where(
			and(
				eq(collections.householdId, ctx.householdId),
				eq(collectionProducts.productId, productId),
			),
		);
}
