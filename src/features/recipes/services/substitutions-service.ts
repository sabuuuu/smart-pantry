import { z } from "zod";
import type { Ctx } from "~/features/household";
import { findPantryItemsWithProduct } from "~/features/pantry/server";
import {
	callAnthropicMessages,
	stripJsonFences,
} from "~/shared/lib/anthropic-client";
import { aiAssistantRateLimiter } from "~/shared/lib/rate-limiter";
import { selectCookableIngredients } from "./pantry-ideas-service";
import { getMissingForRecipe } from "./readiness-service";
import { getRecipe } from "./recipe-service";

export const substitutionItemSchema = z.object({
	missing: z.string().trim().min(1).max(120),
	substitute: z.string().trim().min(1).max(200),
	note: z.string().trim().max(200).optional(),
});

const substitutionsResponseSchema = z.object({
	substitutions: z.array(substitutionItemSchema).max(10),
});

export type SubstitutionSuggestion = z.infer<typeof substitutionItemSchema>;

export type SubstitutionsResult =
	| { ok: true; substitutions: SubstitutionSuggestion[] }
	| { ok: false; errorCode: "rate_limited" | "failed" };

export function parseSubstitutionsJson(
	rawContent: string,
): SubstitutionSuggestion[] {
	const parsed: unknown = JSON.parse(stripJsonFences(rawContent));
	return substitutionsResponseSchema.parse(parsed).substitutions;
}

/**
 * Suggests realistic substitutions for a recipe's missing ingredients using
 * ONLY edible, unexpired items currently in the household's pantry.
 */
export async function suggestMissingSubstitutions(
	ctx: Ctx,
	recipeId: string,
	locale: "en" | "fr" = "en",
): Promise<SubstitutionsResult> {
	const limit = aiAssistantRateLimiter.check(ctx.householdId);
	if (!limit.allowed) return { ok: false, errorCode: "rate_limited" };

	const [recipe, missing, pantryRows] = await Promise.all([
		getRecipe(ctx, recipeId),
		getMissingForRecipe(ctx, recipeId),
		findPantryItemsWithProduct(ctx),
	]);

	if (missing.length === 0) return { ok: true, substitutions: [] };

	const available = selectCookableIngredients(pantryRows);
	if (available.length === 0) return { ok: true, substitutions: [] };

	const language = locale === "fr" ? "French" : "English";
	const system = `You are a practical home cook suggesting ingredient swaps using ONLY items currently in stock in this pantry.
Respond strictly in ${language} with valid JSON (no markdown fences) matching:
{
  "substitutions": [
    { "missing": "missing ingredient", "substitute": "what to use from pantry", "note": "brief ratio or tip" }
  ]
}
Only include swaps that genuinely work and use items listed as available. Omit a missing item if there is no sensible swap.`;

	const user = [
		`Recipe: ${recipe.title}`,
		`Missing ingredients:\n${missing.map((m) => `- ${m.productName ?? m.rawText}`).join("\n")}`,
		`Available pantry items:\n${available
			.slice(0, 60)
			.map((a) => `- ${a.name}`)
			.join("\n")}`,
	].join("\n\n");

	try {
		const raw = await callAnthropicMessages({
			system,
			user,
			maxTokens: 1024,
			timeoutMs: 20_000,
		});
		if (!raw) return { ok: false, errorCode: "failed" };
		return { ok: true, substitutions: parseSubstitutionsJson(raw) };
	} catch (error) {
		console.error("Failed to suggest substitutions:", error);
		return { ok: false, errorCode: "failed" };
	}
}
