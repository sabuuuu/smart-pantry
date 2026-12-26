import type { Ctx } from "~/features/household";
import { recipeImportRateLimiter } from "~/shared/lib/rate-limiter";
import {
	type ImportRecipeResult,
	RecipeImportError,
} from "./recipe-import-service";
import { extractRecipeWithLlm } from "./recipe-llm-fallback";
import {
	createRecipe,
	getIngredientCandidates,
	getRecipe,
	mapIngredient,
} from "./recipe-service";

/**
 * Parses a pasted recipe caption or note (Instagram, TikTok, WhatsApp, etc.)
 * via the existing LLM extractor, creates the recipe, and best-effort maps
 * high-confidence ingredients.
 */
export async function importRecipeFromText(
	ctx: Ctx,
	text: string,
): Promise<ImportRecipeResult> {
	const rateCheck = recipeImportRateLimiter.check(ctx.householdId);
	if (!rateCheck.allowed) {
		throw new RecipeImportError(
			`Rate limit exceeded. Try again in ${rateCheck.retryAfterSeconds} seconds.`,
			"rate_limited",
		);
	}

	const cleaned = text.trim();
	if (cleaned.length < 20) {
		throw new RecipeImportError("Recipe text is too short", "no_recipe_found");
	}

	const extracted = await extractRecipeWithLlm(cleaned);
	if (!extracted || extracted.ingredients.length === 0) {
		throw new RecipeImportError(
			"Could not extract a recipe from the text",
			"no_recipe_found",
		);
	}

	const created = await createRecipe(ctx, {
		householdId: ctx.householdId,
		title: extracted.title,
		prepMinutes: extracted.prepMinutes,
		servings: extracted.servings,
		sourceUrl: null,
		instructions: extracted.instructions,
		ingredients: extracted.ingredients,
	});

	let autoMappedCount = 0;
	for (const ing of created.ingredients) {
		try {
			const candidates = await getIngredientCandidates(ctx, ing.rawText, 1);
			const top = candidates[0];
			if (top && top.score >= 0.8) {
				await mapIngredient(ctx, {
					householdId: ctx.householdId,
					recipeId: created.id,
					ingredientId: ing.id,
					productId: top.id,
				});
				autoMappedCount += 1;
			}
		} catch {
			// Best-effort only.
		}
	}

	const refreshed = await getRecipe(ctx, created.id);
	return { recipe: refreshed, method: "llm", autoMappedCount };
}
