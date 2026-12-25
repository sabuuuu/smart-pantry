import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	assignProductToCollectionSchema,
	createCollectionSchema,
	deleteCollectionSchema,
	getCollectionsSchema,
	getProductCollectionsSchema,
	removeProductFromCollectionSchema,
	updateCollectionSchema,
} from "../schema";
import {
	assignProduct,
	createCollection,
	editCollection,
	listCollections,
	listCollectionsForProduct,
	removeCollection,
	unassignProduct,
} from "../services/collection-service";

export const getCollectionsFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getCollectionsSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const rows = await listCollections(ctx);
		return rows.map((c) => ({
			...c,
			createdAt: c.createdAt.toISOString(),
		}));
	});

export const createCollectionFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => createCollectionSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const created = await createCollection(ctx, data.name, data.filter);
		return {
			...created,
			createdAt: created.createdAt.toISOString(),
		};
	});

export const updateCollectionFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => updateCollectionSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await editCollection(
			ctx,
			data.collectionId,
			data.name,
			data.filter,
		);
		return {
			...updated,
			createdAt: updated.createdAt.toISOString(),
		};
	});

export const deleteCollectionFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => deleteCollectionSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return removeCollection(ctx, data.collectionId);
	});

export const assignProductToCollectionFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => assignProductToCollectionSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return assignProduct(ctx, data.collectionId, data.productId);
	});

export const removeProductFromCollectionFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => removeProductFromCollectionSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return unassignProduct(ctx, data.collectionId, data.productId);
	});

export const getProductCollectionsFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getProductCollectionsSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return listCollectionsForProduct(ctx, data.productId);
	});
