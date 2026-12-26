import type { Ctx } from "~/features/household";
import {
	findTargetLocationForProduct,
	upsertPantryItem,
} from "~/features/pantry/server";
import { getMissingForRecipe } from "~/features/recipes/server";
import {
	deleteCheckedShoppingItems,
	findShoppingItemsByHousehold,
	insertCustomShoppingItem,
	insertMissingItemsForRecipe,
	updateShoppingItemChecked,
} from "../db/shopping-queries";
import type { AddCustomShoppingItemInput } from "../schema";
import type { ShoppingItemWithProduct } from "../types";

export async function getShoppingItems(
	ctx: Ctx,
): Promise<ShoppingItemWithProduct[]> {
	return findShoppingItemsByHousehold(ctx);
}

export async function addMissingToShopping(
	ctx: Ctx,
	recipeId: string,
): Promise<{ addedCount: number }> {
	const missing = await getMissingForRecipe(ctx, recipeId);
	const addedCount = await insertMissingItemsForRecipe(ctx, recipeId, missing);
	return { addedCount };
}

export async function addMissingForRecipes(
	ctx: Ctx,
	recipeIds: string[],
): Promise<{ addedCount: number }> {
	const uniqueIds = [...new Set(recipeIds)];
	let addedCount = 0;
	for (const recipeId of uniqueIds) {
		const missing = await getMissingForRecipe(ctx, recipeId);
		addedCount += await insertMissingItemsForRecipe(ctx, recipeId, missing);
	}
	return { addedCount };
}

export async function addCustomItem(
	ctx: Ctx,
	input: AddCustomShoppingItemInput,
) {
	return insertCustomShoppingItem(ctx, {
		label: input.label,
		productId: input.productId,
	});
}

export async function toggleShoppingItem(
	ctx: Ctx,
	itemId: string,
	isChecked: boolean,
) {
	const result = await updateShoppingItemChecked(ctx, itemId, isChecked);
	if (!result) return null;

	const { item: updated, changed } = result;

	// Only on a real transition, and into the product's existing pantry row
	// rather than a second one at a hardcoded location.
	if (changed && isChecked && updated.productId) {
		const location = await findTargetLocationForProduct(ctx, updated.productId);
		await upsertPantryItem(ctx, {
			productId: updated.productId,
			location,
			status: "in_stock",
		});
	}

	return updated;
}

export async function clearChecked(
	ctx: Ctx,
): Promise<{ clearedCount: number }> {
	const clearedCount = await deleteCheckedShoppingItems(ctx);
	return { clearedCount };
}
