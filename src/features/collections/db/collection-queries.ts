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

import type { CollectionFilter } from "../schema";
import { parseCollectionFilter } from "../services/smart-filter";

const collectionColumns = {
	id: collections.id,
	householdId: collections.householdId,
	name: collections.name,
	filter: collections.filter,
	position: collections.position,
	createdAt: collections.createdAt,
};

function mapCollectionRow<T extends { filter: unknown }>(
	row: T,
): Omit<T, "filter"> & { filter: CollectionFilter | null } {
	return {
		...row,
		filter: parseCollectionFilter(row.filter),
	};
}

export async function insertCollection(
	ctx: Ctx,
	name: string,
	filter?: CollectionFilter | null,
	exec: Executor = getDb(),
) {
	const [created] = await exec
		.insert(collections)
		.values({
			householdId: ctx.householdId,
			name,
			filter: filter ?? null,
		})
		.returning(collectionColumns);

	if (!created) {
		throw new Error("Failed to create collection");
	}

	return mapCollectionRow(created);
}

export async function findCollections(ctx: Ctx, exec: Executor = getDb()) {
	const rows = await exec
		.select(collectionColumns)
		.from(collections)
		.where(eq(collections.householdId, ctx.householdId))
		.orderBy(collections.position);
	return rows.map(mapCollectionRow);
}

export async function findCollectionById(
	ctx: Ctx,
	collectionId: string,
	exec: Executor = getDb(),
) {
	const [row] = await exec
		.select(collectionColumns)
		.from(collections)
		.where(
			and(
				eq(collections.id, collectionId),
				eq(collections.householdId, ctx.householdId),
			),
		)
		.limit(1);
	return row ? mapCollectionRow(row) : null;
}

export async function updateCollection(
	ctx: Ctx,
	collectionId: string,
	name: string,
	filter?: CollectionFilter | null,
	exec: Executor = getDb(),
) {
	const patch: { name: string; filter?: CollectionFilter | null } = { name };
	if (filter !== undefined) patch.filter = filter;

	const [updated] = await exec
		.update(collections)
		.set(patch)
		.where(
			and(
				eq(collections.id, collectionId),
				eq(collections.householdId, ctx.householdId),
			),
		)
		.returning(collectionColumns);

	return updated ? mapCollectionRow(updated) : null;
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
