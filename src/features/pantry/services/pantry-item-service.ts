import { getDb } from "~/db/client";
import type { StockStatus } from "~/db/schema/pantry.ts";
import type { Ctx } from "~/features/household";
import { ConflictError, NotFoundError } from "~/shared/lib/errors";
import {
	findPantryItemByProductAndLocation,
	updatePantryItemDetails,
	updatePantryItemStatusAndQuantity,
} from "../db/pantry-item-queries";
import {
	findPantryItemById,
	updatePantryItemStatus,
} from "../db/pantry-queries";
import {
	deleteConsumptionEventById,
	insertConsumptionEvent,
} from "../db/waste-queries";
import type { CookedItemChange, UpdatePantryItemDetailsInput } from "../schema";

/**
 * Updates a pantry item's location, expiry date, and optional quantity/unit.
 * Guards against moving a row onto a `(productId, location)` slot that already
 * exists in this household so the user gets a clear conflict message.
 */
export async function updateItemDetails(
	ctx: Ctx,
	input: Omit<UpdatePantryItemDetailsInput, "householdId">,
) {
	const existing = await findPantryItemById(ctx, input.itemId);
	if (!existing) {
		throw new NotFoundError(`Pantry item ${input.itemId} not found`);
	}

	if (input.location !== existing.item.location) {
		const conflict = await findPantryItemByProductAndLocation(
			ctx,
			existing.item.productId,
			input.location,
		);
		if (conflict && conflict.id !== existing.item.id) {
			throw new ConflictError(
				"error.pantryLocationTaken",
				`Product ${existing.item.productId} already exists in ${input.location}`,
			);
		}
	}

	const updated = await updatePantryItemDetails(ctx, input.itemId, {
		location: input.location,
		expiresAt: input.expiresAt,
		quantity: input.quantity,
		unit: input.unit,
	});
	if (!updated) {
		throw new NotFoundError(`Pantry item ${input.itemId} not found`);
	}

	return updated;
}

/**
 * Marks a pantry item as wasted and returns the undo token (`previousStatus` +
 * inserted `eventId`) so a mistap on a phone can be rolled back cleanly.
 */
export async function markItemWasted(ctx: Ctx, itemId: string) {
	const db = getDb();
	return db.transaction(async (tx) => {
		const existing = await findPantryItemById(ctx, itemId, tx);
		if (!existing) {
			throw new NotFoundError(`Pantry item ${itemId} not found`);
		}

		const updated = await updatePantryItemStatus(ctx, itemId, "out", tx);
		if (!updated) {
			throw new NotFoundError(`Pantry item ${itemId} not found`);
		}

		const [event] = await insertConsumptionEvent(
			ctx,
			{
				productId: existing.item.productId,
				event: "wasted",
				quantity: existing.item.quantity,
				unit: existing.item.unit,
			},
			tx,
		);

		return {
			itemId: updated.id,
			previousStatus: existing.item.status,
			eventId: event?.id ?? null,
		};
	});
}

/**
 * Reverts a `markItemWasted` action: restores stock status and removes the
 * matching `wasted` event so waste statistics stay accurate.
 */
export async function undoItemWasted(
	ctx: Ctx,
	itemId: string,
	previousStatus: StockStatus,
	eventId: string | null,
) {
	const db = getDb();
	return db.transaction(async (tx) => {
		const updated = await updatePantryItemStatus(
			ctx,
			itemId,
			previousStatus,
			tx,
		);
		if (!updated) {
			throw new NotFoundError(`Pantry item ${itemId} not found`);
		}
		if (eventId) {
			await deleteConsumptionEventById(ctx, eventId, tx);
		}
		return { itemId: updated.id, status: updated.status };
	});
}

/**
 * Applies post-cooking stock updates in one transaction. Logs a `finished`
 * consumption event for each item transitioning into `out`.
 */
export async function applyCookedChanges(
	ctx: Ctx,
	changes: CookedItemChange[],
): Promise<{ updatedCount: number }> {
	const db = getDb();
	return db.transaction(async (tx) => {
		let updatedCount = 0;

		for (const change of changes) {
			const existing = await findPantryItemById(ctx, change.itemId, tx);
			if (!existing) continue;

			const updated = await updatePantryItemStatusAndQuantity(
				ctx,
				change.itemId,
				{
					status: change.status,
					quantity: change.quantity,
					unit: change.unit,
				},
				tx,
			);
			if (!updated) continue;

			updatedCount += 1;
			if (change.status === "out" && existing.item.status !== "out") {
				await insertConsumptionEvent(
					ctx,
					{
						productId: existing.item.productId,
						event: "finished",
						quantity: existing.item.quantity,
						unit: existing.item.unit,
					},
					tx,
				);
			}
		}

		return { updatedCount };
	});
}
