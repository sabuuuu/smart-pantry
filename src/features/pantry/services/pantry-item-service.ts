import { getDb } from "~/db/client";
import type { Ctx } from "~/features/household";
import { ConflictError, NotFoundError } from "~/shared/lib/errors";
import {
	findPantryItemByProductAndLocation,
	updatePantryItemDetails,
	updatePantryItemStatusAndQuantity,
} from "../db/pantry-item-queries";
import { findPantryItemById } from "../db/pantry-queries";
import { insertConsumptionEvent } from "../db/waste-queries";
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
