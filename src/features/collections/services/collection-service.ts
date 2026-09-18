import type { Ctx } from "~/features/household";
import { NotFoundError } from "~/shared/lib/errors";
import {
	assignProductToCollection,
	deleteCollection,
	findCollections,
	findCollectionsForProduct,
	insertCollection,
	removeProductFromCollection,
	updateCollection,
} from "../db/collection-queries";

/**
 * Service to list collections for the current household in display order.
 */
export async function listCollections(ctx: Ctx) {
	return findCollections(ctx);
}

export async function createCollection(ctx: Ctx, name: string) {
	return insertCollection(ctx, name.trim());
}

export async function editCollection(
	ctx: Ctx,
	collectionId: string,
	name: string,
) {
	const updated = await updateCollection(ctx, collectionId, name.trim());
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
