import type { Ctx } from "~/features/household";
import {
	findProduct,
	insertProductAlias,
	searchProducts,
} from "~/features/products/server";
import { NotFoundError } from "~/shared/lib/errors";
import {
	deleteRecipeById,
	findRecipeById,
	findRecipesByHousehold,
	insertRecipeWithIngredients,
	updateRecipeFavourite,
	updateRecipeIngredientProduct,
} from "../db/recipe-queries";
import type {
	CreateRecipeInput,
	MapIngredientInput,
	RecipeWithIngredients,
	UnmapIngredientInput,
} from "../types";
import { extractSearchTermFromIngredient } from "./ingredient-cleaner";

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

export async function getIngredientCandidates(
	ctx: Ctx,
	rawText: string,
	limit = 6,
) {
	const searchTerm = extractSearchTermFromIngredient(rawText);
	if (!searchTerm) return [];

	const results = await searchProducts(ctx, searchTerm, {
		limit,
	});

	// Filter to edible products: food or drink (D7)
	return results.filter((p) => p.kind === "food" || p.kind === "drink");
}

export async function mapIngredient(
	ctx: Ctx,
	input: MapIngredientInput,
	lang = "en",
) {
	const product = await findProduct(ctx, input.productId);
	if (!product) {
		throw new NotFoundError("Product not found");
	}

	// Business rule: Service layer rejects non-edible products here (D7)
	if (product.kind !== "food" && product.kind !== "drink") {
		throw new Error("Only edible products can be mapped to recipes");
	}

	const updated = await updateRecipeIngredientProduct(
		ctx,
		input.ingredientId,
		input.productId,
	);
	if (!updated) {
		throw new NotFoundError("Recipe ingredient not found");
	}

	// Learning layer: confirmed match writes an alias row so the system stops asking (D13)
	const aliasToWrite =
		input.alias?.trim() || extractSearchTermFromIngredient(updated.rawText);
	if (aliasToWrite && aliasToWrite.length >= 2) {
		await insertProductAlias(ctx, input.productId, aliasToWrite, lang);
	}

	return updated;
}

export async function unmapIngredient(ctx: Ctx, input: UnmapIngredientInput) {
	const updated = await updateRecipeIngredientProduct(
		ctx,
		input.ingredientId,
		null,
	);
	if (!updated) {
		throw new NotFoundError("Recipe ingredient not found");
	}
	return updated;
}
