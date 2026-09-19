import type { Ctx } from "~/features/household";
import { NotFoundError } from "~/shared/lib/errors";
import {
	deleteRecipeById,
	findRecipeById,
	findRecipesByHousehold,
	insertRecipeWithIngredients,
	updateRecipeFavourite,
} from "../db/recipe-queries";
import type { CreateRecipeInput, RecipeWithIngredients } from "../types";

/**
 * Parses multiline ingredients text into clean individual rawText lines.
 * Strips empty lines and trims whitespace.
 */
export function parseIngredientLines(text: string): string[] {
	return text
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line) => line.length > 0);
}

export async function createRecipe(
	ctx: Ctx,
	input: CreateRecipeInput,
): Promise<RecipeWithIngredients> {
	const ingredientLines = parseIngredientLines(input.ingredientsText);

	if (ingredientLines.length === 0) {
		throw new Error("At least one ingredient is required");
	}

	const result = await insertRecipeWithIngredients(
		ctx,
		{
			title: input.title.trim(),
			prepMinutes: input.prepMinutes ?? null,
			servings: input.servings ?? null,
			sourceUrl: input.sourceUrl?.trim() || null,
			instructions: input.instructions?.trim() || null,
			rawText: input.ingredientsText,
		},
		ingredientLines,
	);

	return {
		...result.recipe,
		ingredients: result.ingredients,
	};
}

export async function listRecipes(ctx: Ctx): Promise<RecipeWithIngredients[]> {
	const rows = await findRecipesByHousehold(ctx);
	return rows.map((r) => ({
		...r.recipe,
		ingredients: r.ingredients,
	}));
}

export async function getRecipe(
	ctx: Ctx,
	recipeId: string,
): Promise<RecipeWithIngredients> {
	const found = await findRecipeById(ctx, recipeId);
	if (!found) {
		throw new NotFoundError("Recipe not found");
	}
	return {
		...found.recipe,
		ingredients: found.ingredients,
	};
}

export async function toggleFavourite(
	ctx: Ctx,
	recipeId: string,
	isFavourite: boolean,
) {
	const updated = await updateRecipeFavourite(ctx, recipeId, isFavourite);
	if (!updated) {
		throw new NotFoundError("Recipe not found");
	}
	return updated;
}

export async function removeRecipe(ctx: Ctx, recipeId: string) {
	const deleted = await deleteRecipeById(ctx, recipeId);
	if (!deleted) {
		throw new NotFoundError("Recipe not found");
	}
	return { success: true };
}
