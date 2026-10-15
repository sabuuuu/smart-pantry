import type { Ctx } from "~/features/household";
import { ConflictError } from "~/shared/lib/errors";
import { recipeImportRateLimiter } from "~/shared/lib/rate-limiter";
import type { RecipeWithIngredients } from "../types";
import {
	type ExtractedRecipe,
	extractRecipeFromJsonLd,
} from "./recipe-extractor";
import { extractRecipeWithLlm } from "./recipe-llm-fallback";
import {
	createRecipe,
	getIngredientCandidates,
	getRecipe,
	mapIngredient,
} from "./recipe-service";

export type ImportRecipeResult = {
	recipe: RecipeWithIngredients;
	method: "json_ld" | "llm";
	autoMappedCount: number;
};

const IMPORT_ERROR_KEYS = {
	rate_limited: "recipe.importErrorRateLimited",
	invalid_url: "recipe.importErrorInvalidUrl",
	fetch_failed: "recipe.importErrorFetchFailed",
	no_recipe_found: "recipe.importErrorNoRecipe",
} as const;

/**
 * A `ConflictError`, so `appErrorMiddleware` sends the client a message key it
 * can translate. As a plain `Error`, the English `message` went to the client
 * and French users read "Could not retrieve webpage content".
 */
export class RecipeImportError extends ConflictError {
	constructor(
		message: string,
		public readonly code: keyof typeof IMPORT_ERROR_KEYS,
	) {
		super(IMPORT_ERROR_KEYS[code], message);
	}
}

/**
 * Imports a recipe from a web URL using JSON-LD first, falling back to an LLM.
 * Automatically attempts to match and map extracted ingredients to existing catalog products.
 */
export async function importRecipeFromUrl(
	ctx: Ctx,
	url: string,
): Promise<ImportRecipeResult> {
	// 1. Rate limiting per household
	const rateCheck = recipeImportRateLimiter.check(ctx.householdId);
	if (!rateCheck.allowed) {
		throw new RecipeImportError(
			`Rate limit exceeded. Try again in ${rateCheck.retryAfterSeconds} seconds.`,
			"rate_limited",
		);
	}

	// 2. Validate URL format
	let parsedUrl: URL;
	try {
		parsedUrl = new URL(url.trim());
		if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
			throw new Error("Invalid protocol");
		}
	} catch {
		throw new RecipeImportError("Invalid recipe URL", "invalid_url");
	}

	// 3. Fetch HTML content
	let html: string;
	try {
		const res = await fetch(parsedUrl.href, {
			headers: {
				"User-Agent":
					"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 SmartPantry/1.0",
				Accept:
					"text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
			},
			signal: AbortSignal.timeout(10_000),
		});

		if (!res.ok) {
			throw new Error(`Fetch failed with status ${res.status}`);
		}

		html = await res.text();
	} catch {
		throw new RecipeImportError(
			"Could not retrieve webpage content",
			"fetch_failed",
		);
	}

	// 4. Try JSON-LD first (schema.org/Recipe)
	let extracted: ExtractedRecipe | null = extractRecipeFromJsonLd(
		html,
		parsedUrl.href,
	);
	let method: "json_ld" | "llm" = "json_ld";

	// 5. Fallback to LLM if JSON-LD missing or incomplete (D20)
	if (!extracted || extracted.ingredients.length === 0) {
		extracted = await extractRecipeWithLlm(html, parsedUrl.href);
		method = "llm";
	}

	if (!extracted || extracted.ingredients.length === 0) {
		throw new RecipeImportError(
			"No recipe found on the page",
			"no_recipe_found",
		);
	}

	// 6. Create recipe in household
	const created = await createRecipe(ctx, {
		householdId: ctx.householdId,
		title: extracted.title,
		prepMinutes: extracted.prepMinutes,
		servings: extracted.servings,
		sourceUrl: extracted.sourceUrl,
		instructions: extracted.instructions,
		ingredients: extracted.ingredients,
	});

	// 7. Auto-map high confidence ingredients to pantry catalog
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
				autoMappedCount++;
			}
		} catch {
			// Auto-mapping is best effort, failures stay unmapped
		}
	}

	const refreshed = await getRecipe(ctx, created.id);

	return {
		recipe: refreshed,
		method,
		autoMappedCount,
	};
}
