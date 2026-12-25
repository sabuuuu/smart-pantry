import type { StockStatus } from "~/db/schema/pantry.ts";
import {
	findCollectionById,
	matchesCollectionFilter,
} from "~/features/collections/server";
import type { Ctx } from "~/features/household";
import { findProduct } from "~/features/products/server";
import { NotFoundError } from "~/shared/lib/errors";
import { findExpiringPantryItems } from "../db/expiry-queries";
import { findCollectionNamesByProduct } from "../db/pantry-lookups";
import {
	deletePantryItem,
	findPantryItemById,
	findPantryItemsWithProduct,
	type PantryItemRow,
	updatePantryItemOpenState,
	updatePantryItemQuantity,
	updatePantryItemStatus,
	upsertPantryItem,
} from "../db/pantry-queries";
import { insertConsumptionEvent } from "../db/waste-queries";
import type { AddPantryItemInput } from "../schema";
import type { PantryItemDetail } from "../types";
import {
	computeExpiresAt,
	computeOpenedExpiresAt,
	formatIsoDate,
	getDaysUntilExpiry,
	isExpired,
	isExpiringSoon,
} from "./expiry-service";

function toPantryItemDetail(
	{ item, product }: PantryItemRow,
	collectionsByProduct: Map<string, string[]>,
): PantryItemDetail {
	const daysUntilExpiry = getDaysUntilExpiry(item.expiresAt);
	return {
		id: item.id,
		householdId: item.householdId,
		productId: item.productId,
		productHouseholdId: product.householdId,
		productName: product.name,
		productBrand: product.brand,
		productKind: product.kind,
		productCategory: product.category,
		isStaple: product.isStaple,
		location: item.location,
		status: item.status,
		quantity: item.quantity,
		unit: item.unit,
		openedAt: item.openedAt,
		expiresAt: item.expiresAt,
		barcode: item.barcode,
		note: item.note,
		updatedAt: item.updatedAt,
		daysUntilExpiry,
		isExpired: isExpired(item.expiresAt),
		isExpiringSoon: isExpiringSoon(item.expiresAt),
		collections: collectionsByProduct.get(item.productId) ?? [],
	};
}

/**
 * Lists pantry items with computed expiry details, optionally filtered by a
 * manual collection or a smart collection's saved filter.
 */
export async function listPantry(
	ctx: Ctx,
	options: { collectionId?: string } = {},
): Promise<PantryItemDetail[]> {
	const smartFilter = options.collectionId
		? ((await findCollectionById(ctx, options.collectionId))?.filter ?? null)
		: null;

	const [rows, collectionsByProduct] = await Promise.all([
		findPantryItemsWithProduct(ctx, {
			collectionId: smartFilter ? undefined : options.collectionId,
		}),
		findCollectionNamesByProduct(ctx),
	]);

	const details = rows.map((row) =>
		toPantryItemDetail(row, collectionsByProduct),
	);
	return smartFilter
		? details.filter((item) => matchesCollectionFilter(item, smartFilter))
		: details;
}

/**
 * Lists pantry items that are expired or expiring within maxDays (default 7),
 * excluding items with status 'out'.
 */
export async function listExpiringPantry(
	ctx: Ctx,
	options: { maxDays?: number } = {},
): Promise<PantryItemDetail[]> {
	const [rows, collectionsByProduct] = await Promise.all([
		findExpiringPantryItems(ctx, options),
		findCollectionNamesByProduct(ctx),
	]);

	return rows.map((row) => toPantryItemDetail(row, collectionsByProduct));
}

/**
 * Updates stock status of an item (in_stock, low, out).
 * Logs a `finished` consumption event when transitioning into `out`.
 */
export async function setItemStatus(
	ctx: Ctx,
	itemId: string,
	status: StockStatus,
) {
	const existing = await findPantryItemById(ctx, itemId);
	if (!existing) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}

	const updated = await updatePantryItemStatus(ctx, itemId, status);
	if (!updated) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}

	if (status === "out" && existing.item.status !== "out") {
		await insertConsumptionEvent(ctx, {
			productId: existing.item.productId,
			event: "finished",
			quantity: existing.item.quantity,
			unit: existing.item.unit,
		});
	}

	return updated;
}

/**
 * Marks a pantry item as wasted: sets status to `out` and records a `wasted`
 * consumption event so waste statistics reflect discarded items.
 */
export async function markItemWasted(ctx: Ctx, itemId: string) {
	const existing = await findPantryItemById(ctx, itemId);
	if (!existing) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}

	const updated = await updatePantryItemStatus(ctx, itemId, "out");
	if (!updated) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}

	await insertConsumptionEvent(ctx, {
		productId: existing.item.productId,
		event: "wasted",
		quantity: existing.item.quantity,
		unit: existing.item.unit,
	});

	return updated;
}

export async function setItemQuantity(
	ctx: Ctx,
	itemId: string,
	quantity: string | null,
	unit: string | null,
) {
	const updated = await updatePantryItemQuantity(ctx, itemId, quantity, unit);
	if (!updated) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}
	return updated;
}

/**
 * Marks an item as opened, re-calculating its expiration date
 * based on the product's shelfLifeOpened.
 */
export async function openItem(ctx: Ctx, itemId: string, openedAt?: string) {
	const row = await findPantryItemById(ctx, itemId);
	if (!row) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}

	const effectiveOpenedAt = openedAt ?? formatIsoDate(new Date());

	// Opening only shortens. Never extends, never wipes an existing date.
	const newExpiresAt = computeOpenedExpiresAt({
		shelfLifeOpened: row.product.shelfLifeOpened,
		openedAt: effectiveOpenedAt,
		currentExpiresAt: row.item.expiresAt,
	});

	const updated = await updatePantryItemOpenState(ctx, itemId, {
		openedAt: effectiveOpenedAt,
		expiresAt: newExpiresAt,
		// Re-opening an already-open item must not overwrite the sealed date with
		// the shortened one it was replaced by.
		sealedExpiresAt: row.item.sealedExpiresAt ?? row.item.expiresAt,
	});
	if (!updated) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}

	if (!row.item.openedAt) {
		await insertConsumptionEvent(ctx, {
			productId: row.item.productId,
			event: "opened",
			quantity: row.item.quantity,
			unit: row.item.unit,
		});
	}

	return updated;
}

/**
 * Undoes `openItem`.
 *
 * Opening is one tap on a crowded row, so it gets mistapped. Reverting puts
 * back the expiry the item had while sealed rather than recomputing one, which
 * would silently replace a date the user typed. Already-sealed items are
 * returned untouched so a double tap is harmless.
 */
export async function closeItem(ctx: Ctx, itemId: string) {
	const row = await findPantryItemById(ctx, itemId);
	if (!row) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}

	if (!row.item.openedAt) {
		return row.item;
	}

	const updated = await updatePantryItemOpenState(ctx, itemId, {
		openedAt: null,
		expiresAt: row.item.sealedExpiresAt ?? row.item.expiresAt,
		sealedExpiresAt: null,
	});
	if (!updated) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}

	return updated;
}

/**
 * Adds an item to the pantry or updates existing item status and expiration date.
 */
export async function addPantryItem(
	ctx: Ctx,
	input: Omit<AddPantryItemInput, "householdId">,
) {
	const product = await findProduct(ctx, input.productId);
	if (!product) {
		throw new NotFoundError(`Product ${input.productId} not found`);
	}

	const location = input.location ?? product.defaultLocation ?? "pantry";
	const today = formatIsoDate(new Date());

	// If explicit expiresAt given, use it. Otherwise derive using product shelf-life defaults.
	const expiresAt =
		input.expiresAt !== undefined
			? input.expiresAt
			: computeExpiresAt({
					shelfLife: {
						shelfLifePantry: product.shelfLifePantry,
						shelfLifeFridge: product.shelfLifeFridge,
						shelfLifeFreezer: product.shelfLifeFreezer,
						shelfLifeOpened: product.shelfLifeOpened,
					},
					location,
					referenceDate: today,
				});

	return upsertPantryItem(ctx, {
		productId: input.productId,
		location,
		status: input.status ?? "in_stock",
		quantity: input.quantity ?? null,
		unit: input.unit ?? product.defaultUnit ?? null,
		expiresAt,
		barcode: input.barcode ?? null,
		note: input.note ?? null,
	});
}

/**
 * Removes an item from the pantry.
 */
export async function removePantryItem(ctx: Ctx, itemId: string) {
	const deleted = await deletePantryItem(ctx, itemId);
	if (!deleted) {
		throw new NotFoundError(`Pantry item ${itemId} not found`);
	}
	return { success: true };
}
