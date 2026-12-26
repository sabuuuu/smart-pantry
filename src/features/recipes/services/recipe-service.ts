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
import { updateRecipeWithIngredients } from "../db/recipe-update-queries";
import type { UpdateRecipeInput } from "../schema";
import type {
	CreateRecipeInput,
	MapIngredientInput,
	RecipeWithIngredients,
	UnmapIngredientInput,
} from "../types";
import { extractSearchTermFromIngredient } from "./ingredient-cleaner";

/**
 * Renders a structured row back into the single line a human would write.
 *
 * `rawText` stays the display string and the mapper's input - it is what the
 * ingredient list shows and what `extractSearchTermFromIngredient` reads - while
 * quantity and unit are now also kept in their own columns instead of being
 * flattened into the sentence and lost.
 */
export function composeIngredientLine(row: {
	name: string;
	quantity?: string;
	unit?: string;
}): string {
	return [row.quantity?.trim(), row.unit?.trim(), row.name.trim()]
		.filter((part): part is string => Boolean(part && part.length > 0))
		.join(" ");
}

export async function createRecipe(
	ctx: Ctx,
	input: CreateRecipeInput,
): Promise<RecipeWithIngredients> {
	const rows = input.ingredients
		.filter((row) => row.name.trim().length > 0)
		.map((row) => ({
			rawText: composeIngredientLine(row),
			quantity: row.quantity?.trim() || null,
			unit: row.unit?.trim() || null,
			optional: row.optional ?? false,
		}));

	if (rows.length === 0) {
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
			rawText: rows.map((row) => row.rawText).join("\n"),
		},
		rows,
	);

	return {
		...result.recipe,
		ingredients: result.ingredients,
	};
}

export async function updateRecipe(
	ctx: Ctx,
	input: UpdateRecipeInput,
): Promise<RecipeWithIngredients> {
	const rows = input.ingredients
		.filter((row) => row.name.trim().length > 0)
		.map((row) => ({
			rawText: composeIngredientLine(row),
			quantity: row.quantity?.trim() || null,
			unit: row.unit?.trim() || null,
			optional: row.optional ?? false,
			productId: row.productId ?? null,
		}));

	if (rows.length === 0) {
		throw new Error("At least one ingredient is required");
	}

	const result = await updateRecipeWithIngredients(
		ctx,
		input.recipeId,
		{
			title: input.title.trim(),
			prepMinutes: input.prepMinutes ?? null,
			servings: input.servings ?? null,
			sourceUrl: input.sourceUrl?.trim() || null,
			instructions: input.instructions?.trim() || null,
			rawText: rows.map((row) => row.rawText).join("\n"),
		},
		rows,
	);
	if (!result) {
		throw new NotFoundError("Recipe not found");
	}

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
