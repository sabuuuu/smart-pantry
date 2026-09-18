import type { StockStatus } from "~/db/schema/pantry.ts";
import type { Ctx } from "~/features/household";
import { findProduct } from "~/features/products/server";
import { NotFoundError } from "~/shared/lib/errors";
import {
	deletePantryItem,
	findPantryItemById,
	findPantryItemsWithProduct,
	updatePantryItemOpened,
	updatePantryItemStatus,
	upsertPantryItem,
} from "../db/pantry-queries";
import type { AddPantryItemInput } from "../schema";
import type { PantryItemDetail } from "../types";
import {
	computeExpiresAt,
	formatIsoDate,
	getDaysUntilExpiry,
	isExpired,
	isExpiringSoon,
} from "./expiry-service";

/**
 * Lists pantry items with computed expiry details, optionally filtered by collection.
 */
export async function listPantry(
	ctx: Ctx,
	options: { collectionId?: string } = {},
): Promise<PantryItemDetail[]> {
	const rows = await findPantryItemsWithProduct(ctx, options);

	return rows.map(({ item, product }): PantryItemDetail => {
		const daysUntilExpiry = getDaysUntilExpiry(item.expiresAt);
		return {
			id: item.id,
			householdId: item.householdId,
			productId: item.productId,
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
		};
	});
}

/**
 * Updates stock status of an item (in_stock, low, out).
 */
export async function setItemStatus(
	ctx: Ctx,
	itemId: string,
	status: StockStatus,
) {
	const updated = await updatePantryItemStatus(ctx, itemId, status);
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

	// Derive new expiration date using shelfLifeOpened
	const newExpiresAt = computeExpiresAt({
		shelfLife: {
			shelfLifePantry: row.product.shelfLifePantry,
			shelfLifeFridge: row.product.shelfLifeFridge,
			shelfLifeFreezer: row.product.shelfLifeFreezer,
			shelfLifeOpened: row.product.shelfLifeOpened,
		},
		location: row.item.location,
		openedAt: effectiveOpenedAt,
		// If existing sealed expiresAt is sooner than opened expiry, computeExpiresAt caps it
		referenceDate: row.item.expiresAt ?? undefined,
	});

	const updated = await updatePantryItemOpened(
		ctx,
		itemId,
		effectiveOpenedAt,
		newExpiresAt,
	);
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
