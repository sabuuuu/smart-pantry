import type { Ctx } from "~/features/household";
import { NotFoundError } from "~/shared/lib/errors";
import {
	assignProductToCollection,
	deleteCollection,
	findCollectionById,
	findCollections,
	findCollectionsForProduct,
	insertCollection,
	removeProductFromCollection,
	updateCollection,
} from "../db/collection-queries";
import type { CollectionFilter } from "../schema";

/**
 * Service to list collections for the current household in display order.
 */
export async function listCollections(ctx: Ctx) {
	return findCollections(ctx);
}

export async function getCollection(ctx: Ctx, collectionId: string) {
	return findCollectionById(ctx, collectionId);
}

export async function createCollection(
	ctx: Ctx,
	name: string,
	filter?: CollectionFilter | null,
) {
	return insertCollection(ctx, name.trim(), filter);
}

export async function editCollection(
	ctx: Ctx,
	collectionId: string,
	name: string,
	filter?: CollectionFilter | null,
) {
	const updated = await updateCollection(
		ctx,
		collectionId,
		name.trim(),
		filter,
	);
	if (!updated) {
		throw new NotFoundError(`Collection ${collectionId} not found`);
	}
	return updated;
}

export async function removeCollection(ctx: Ctx, collectionId: string) {
	const deleted = await deleteCollection(ctx, collectionId);
	if (!deleted) {
		throw new NotFoundError(`Collection ${collectionId} not found`);
	}
	return { success: true };
}

export async function assignProduct(
	ctx: Ctx,
	collectionId: string,
	productId: string,
) {
	return assignProductToCollection(ctx, collectionId, productId);
}

export async function unassignProduct(
	ctx: Ctx,
	collectionId: string,
	productId: string,
) {
	return removeProductFromCollection(ctx, collectionId, productId);
}

export async function listCollectionsForProduct(ctx: Ctx, productId: string) {
	return findCollectionsForProduct(ctx, productId);
}
