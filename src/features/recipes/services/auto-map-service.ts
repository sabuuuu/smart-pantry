import { z } from "zod";
import type { Ctx } from "~/features/household";
import {
	callAnthropicMessages,
	stripJsonFences,
} from "~/shared/lib/anthropic-client";
import { NotFoundError } from "~/shared/lib/errors";
import { aiAssistantRateLimiter } from "~/shared/lib/rate-limiter";
import {
	getIngredientCandidates,
	getRecipe,
	mapIngredient,
} from "./recipe-service";

const matchItemSchema = z.object({
	ingredientId: z.string().min(1),
	productId: z.string().nullable(),
	confidence: z.enum(["high", "medium", "low"]),
});

const autoMapResponseSchema = z.object({
	matches: z.array(matchItemSchema),
});

export type AutoMapSuggestion = z.infer<typeof matchItemSchema>;

export type AutoMapResult =
	| { ok: true; appliedCount: number }
	| { ok: false; errorCode: "rate_limited" | "failed" };

/**
 * Parses LLM JSON and keeps ONLY `high`-confidence matches whose `productId`
 * belongs to that ingredient's real allowed candidate list. Never lets the
 * model invent IDs or map non-edible products (D7).
 */
export function filterValidHighConfidenceMatches(
	rawContent: string,
	allowedByIngredient: Map<string, ReadonlySet<string>>,
): Array<{ ingredientId: string; productId: string }> {
	const parsed: unknown = JSON.parse(stripJsonFences(rawContent));
	const validated = autoMapResponseSchema.parse(parsed);
	const accepted: Array<{ ingredientId: string; productId: string }> = [];
	const seen = new Set<string>();

	for (const match of validated.matches) {
		if (match.confidence !== "high" || !match.productId) continue;
		if (seen.has(match.ingredientId)) continue;
		const allowed = allowedByIngredient.get(match.ingredientId);
		if (!allowed || !allowed.has(match.productId)) continue;

		seen.add(match.ingredientId);
		accepted.push({
			ingredientId: match.ingredientId,
			productId: match.productId,
		});
	}

	return accepted;
}

/**
 * Batch-maps unmapped recipe ingredients against top edible catalog candidates
 * using a single Anthropic request. Only `high`-confidence, allow-listed matches
 * are saved.
 */
export async function autoMapRecipeIngredients(
	ctx: Ctx,
	recipeId: string,
	locale: "en" | "fr" = "en",
): Promise<AutoMapResult> {
	const limit = aiAssistantRateLimiter.check(ctx.householdId);
	if (!limit.allowed) return { ok: false, errorCode: "rate_limited" };

	const recipe = await getRecipe(ctx, recipeId);
	if (!recipe) throw new NotFoundError("Recipe not found");

	const unmapped = recipe.ingredients.filter((ing) => !ing.productId);
	if (unmapped.length === 0) return { ok: true, appliedCount: 0 };

	const allowedByIngredient = new Map<string, Set<string>>();
	const promptBlocks: string[] = [];

	for (const ing of unmapped.slice(0, 30)) {
		const candidates = await getIngredientCandidates(ctx, ing.rawText, 6);
		if (candidates.length === 0) continue;

		allowedByIngredient.set(
			ing.id,
			new Set(candidates.map((candidate) => candidate.id)),
		);
		const candidateLines = candidates
			.map(
				(c) =>
					`    - { "id": "${c.id}", "name": "${c.name}"${c.brand ? `, "brand": "${c.brand}"` : ""} }`,
			)
			.join("\n");
		promptBlocks.push(
			`- ingredientId: "${ing.id}", rawText: "${ing.rawText}"\n  candidates:\n${candidateLines}`,
		);
	}

	if (promptBlocks.length === 0) return { ok: true, appliedCount: 0 };

	const system = `You match recipe ingredient strings to the exact product from each ingredient's candidate list.
Respond strictly in valid JSON (no markdown fences) matching:
{ "matches": [ { "ingredientId": "string", "productId": "string or null", "confidence": "high" | "medium" | "low" } ] }
Rules:
- Only pick a productId from that ingredient's provided candidates list, or null if none clearly fits.
- Use "high" ONLY when the candidate is unmistakably the same ingredient (singular/plural, EN/FR synonym ok, e.g. "oeufs" -> "Eggs").
- Never guess brand-specific or unrelated products as "high".`;

	try {
		const raw = await callAnthropicMessages({
			system,
			user: promptBlocks.join("\n\n"),
			maxTokens: 1536,
			timeoutMs: 20_000,
		});
		if (!raw) return { ok: false, errorCode: "failed" };

		const accepted = filterValidHighConfidenceMatches(raw, allowedByIngredient);
		let appliedCount = 0;

		for (const match of accepted) {
			try {
				await mapIngredient(
					ctx,
					{
						householdId: ctx.householdId,
						recipeId,
						ingredientId: match.ingredientId,
						productId: match.productId,
					},
					locale,
				);
				appliedCount += 1;
			} catch {
				// Leave failed rows unmapped rather than failing the whole batch.
			}
		}

		return { ok: true, appliedCount };
	} catch (error) {
		console.error("Failed to auto-map recipe ingredients:", error);
		return { ok: false, errorCode: "failed" };
	}
}
