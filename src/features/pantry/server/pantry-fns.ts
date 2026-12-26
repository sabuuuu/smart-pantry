import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	addPantryItemSchema,
	applyCookedChangesSchema,
	closePantryItemSchema,
	getExpiringPantrySchema,
	listPantrySchema,
	openPantryItemSchema,
	removePantryItemSchema,
	searchInShopSchema,
	setPantryItemStatusSchema,
	updatePantryItemDetailsSchema,
	updatePantryItemQuantitySchema,
} from "../schema";
import {
	applyCookedChanges,
	updateItemDetails,
} from "../services/pantry-item-service";
import {
	addPantryItem,
	closeItem,
	listExpiringPantry,
	listPantry,
	openItem,
	removePantryItem,
	setItemQuantity,
	setItemStatus,
} from "../services/pantry-service";
import { searchInShop } from "../services/shop-service";
import type { InShopItem, PantryItemDetail } from "../types";

export const getPantryFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => listPantrySchema.parse(data))
	.handler(async ({ data }): Promise<PantryItemDetail[]> => {
		const ctx = await requireHousehold(data.householdId);
		return listPantry(ctx, { collectionId: data.collectionId });
	});

export const getExpiringPantryFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getExpiringPantrySchema.parse(data))
	.handler(async ({ data }): Promise<PantryItemDetail[]> => {
		const ctx = await requireHousehold(data.householdId);
		return listExpiringPantry(ctx, { maxDays: data.maxDays });
	});

export const setPantryItemStatusFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => setPantryItemStatusSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await setItemStatus(ctx, data.itemId, data.status);
		return {
			...updated,
			createdAt: updated.createdAt.toISOString(),
			updatedAt: updated.updatedAt.toISOString(),
		};
	});

export const updatePantryItemQuantityFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => updatePantryItemQuantitySchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await setItemQuantity(
			ctx,
			data.itemId,
			data.quantity,
			data.unit,
		);
		return {
			...updated,
			createdAt: updated.createdAt.toISOString(),
			updatedAt: updated.updatedAt.toISOString(),
		};
	});

export const updatePantryItemDetailsFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => updatePantryItemDetailsSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await updateItemDetails(ctx, {
			itemId: data.itemId,
			location: data.location,
			expiresAt: data.expiresAt,
			quantity: data.quantity,
			unit: data.unit,
		});
		return {
			...updated,
			createdAt: updated.createdAt.toISOString(),
			updatedAt: updated.updatedAt.toISOString(),
		};
	});

export const applyCookedChangesFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => applyCookedChangesSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return applyCookedChanges(ctx, data.changes);
	});

export const openPantryItemFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => openPantryItemSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await openItem(ctx, data.itemId, data.openedAt);
		return {
			...updated,
			createdAt: updated.createdAt.toISOString(),
			updatedAt: updated.updatedAt.toISOString(),
		};
	});

export const closePantryItemFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => closePantryItemSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const updated = await closeItem(ctx, data.itemId);
		return {
			...updated,
			createdAt: updated.createdAt.toISOString(),
			updatedAt: updated.updatedAt.toISOString(),
		};
	});

export const addPantryItemFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => addPantryItemSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		const item = await addPantryItem(ctx, {
			productId: data.productId,
			location: data.location,
			status: data.status,
			quantity: data.quantity,
			unit: data.unit,
			expiresAt: data.expiresAt,
			note: data.note,
		});

		return {
			id: item.id,
			householdId: item.householdId,
			productId: item.productId,
			location: item.location,
			status: item.status,
			quantity: item.quantity,
			unit: item.unit,
			openedAt: item.openedAt,
			expiresAt: item.expiresAt,
			barcode: item.barcode,
			note: item.note,
			createdAt: item.createdAt.toISOString(),
			updatedAt: item.updatedAt.toISOString(),
		};
	});

export const removePantryItemFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => removePantryItemSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return removePantryItem(ctx, data.itemId);
	});

export const searchInShopFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => searchInShopSchema.parse(data))
	.handler(async ({ data }): Promise<InShopItem[]> => {
		const ctx = await requireHousehold(data.householdId);
		return searchInShop(ctx, data.query, {
			kind: data.kind,
			limit: data.limit,
		});
	});
