import { and, eq } from "drizzle-orm";
import { getDb } from "~/db/client";
import { recipeIngredients, recipes } from "~/db/schema/recipes";
import type { Ctx } from "~/features/household";
import {
	findRecipeById,
	type NewRecipeData,
	type RecipeWithIngredientsRow,
} from "./recipe-queries";

export type UpdateIngredientRow = {
	rawText: string;
	quantity: string | null;
	unit: string | null;
	optional: boolean;
	productId: string | null;
};

/**
 * Updates a recipe's metadata and replaces its ingredient rows inside one
 * transaction, preserving any carried-over `productId` mappings.
 */
export async function updateRecipeWithIngredients(
	ctx: Ctx,
	recipeId: string,
	data: NewRecipeData,
	ingredientRows: UpdateIngredientRow[],
): Promise<RecipeWithIngredientsRow | null> {
	const db = getDb();

	const updatedId = await db.transaction(async (tx) => {
		const [updated] = await tx
			.update(recipes)
			.set({
				title: data.title,
				prepMinutes: data.prepMinutes ?? null,
				servings: data.servings ?? null,
				sourceUrl: data.sourceUrl || null,
				instructions: data.instructions || null,
				rawText: data.rawText || null,
				updatedAt: new Date(),
			})
			.where(
				and(eq(recipes.id, recipeId), eq(recipes.householdId, ctx.householdId)),
			)
			.returning({ id: recipes.id });

		if (!updated) return null;

		await tx
			.delete(recipeIngredients)
			.where(eq(recipeIngredients.recipeId, updated.id));

		if (ingredientRows.length > 0) {
			await tx.insert(recipeIngredients).values(
				ingredientRows.map((row, idx) => ({
					recipeId: updated.id,
					rawText: row.rawText,
					quantity: row.quantity,
					unit: row.unit,
					optional: row.optional,
					productId: row.productId,
					position: idx,
				})),
			);
		}

		return updated.id;
	});

	if (!updatedId) return null;
	return findRecipeById(ctx, updatedId);
}
