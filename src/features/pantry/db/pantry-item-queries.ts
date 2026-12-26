import { and, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import {
	type PantryItem,
	pantryItems,
	type StockStatus,
} from "~/db/schema/pantry.ts";
import type { StorageLocation } from "~/db/schema/products.ts";
import type { Ctx } from "~/features/household";

export async function findPantryItemByProductAndLocation(
	ctx: Ctx,
	productId: string,
	location: StorageLocation,
	exec: Executor = getDb(),
): Promise<PantryItem | null> {
	const [row] = await exec
		.select()
		.from(pantryItems)
		.where(
			and(
				eq(pantryItems.householdId, ctx.householdId),
				eq(pantryItems.productId, productId),
				eq(pantryItems.location, location),
			),
		)
		.limit(1);

	return row ?? null;
}

export async function updatePantryItemDetails(
	ctx: Ctx,
	itemId: string,
	patch: {
		location: StorageLocation;
		expiresAt: string | null;
		quantity: string | null;
		unit: string | null;
	},
	exec: Executor = getDb(),
): Promise<PantryItem | null> {
	const normalizedQty = patch.quantity
		? patch.quantity.replace(",", ".")
		: null;
	const [updated] = await exec
		.update(pantryItems)
		.set({
			location: patch.location,
			expiresAt: patch.expiresAt,
			quantity: normalizedQty,
			unit: normalizedQty ? patch.unit?.trim() || null : null,
			updatedAt: new Date(),
		})
		.where(
			and(
				eq(pantryItems.id, itemId),
				eq(pantryItems.householdId, ctx.householdId),
			),
		)
		.returning();

	return updated ?? null;
}

export async function updatePantryItemStatusAndQuantity(
	ctx: Ctx,
	itemId: string,
	patch: {
		status: StockStatus;
		quantity?: string | null;
		unit?: string | null;
	},
	exec: Executor = getDb(),
): Promise<PantryItem | null> {
	const setFields: {
		status: StockStatus;
		quantity?: string | null;
		unit?: string | null;
		updatedAt: Date;
	} = {
		status: patch.status,
		updatedAt: new Date(),
	};
	if (patch.quantity !== undefined) {
		const normalizedQty = patch.quantity
			? patch.quantity.replace(",", ".")
			: null;
		setFields.quantity = normalizedQty;
		setFields.unit = normalizedQty ? patch.unit?.trim() || null : null;
	}

	const [updated] = await exec
		.update(pantryItems)
		.set(setFields)
		.where(
			and(
				eq(pantryItems.id, itemId),
				eq(pantryItems.householdId, ctx.householdId),
			),
		)
		.returning();

	return updated ?? null;
}
