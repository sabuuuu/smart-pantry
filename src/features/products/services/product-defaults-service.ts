import { z } from "zod";
import type { Ctx } from "~/features/household";
import {
	callAnthropicMessages,
	stripJsonFences,
} from "~/shared/lib/anthropic-client";
import { aiAssistantRateLimiter } from "~/shared/lib/rate-limiter";

export const productDefaultsSchema = z.object({
	kind: z.enum([
		"food",
		"drink",
		"cleaning",
		"hygiene",
		"household",
		"pet",
		"other",
	]),
	category: z.string().trim().max(40).nullable().optional(),
	defaultLocation: z.enum(["pantry", "fridge", "freezer", "counter"]),
	defaultUnit: z.string().trim().max(20).nullable().optional(),
	shelfLifePantry: z.number().int().min(1).max(3650).nullable().optional(),
	shelfLifeFridge: z.number().int().min(1).max(3650).nullable().optional(),
	shelfLifeFreezer: z.number().int().min(1).max(3650).nullable().optional(),
	shelfLifeOpened: z.number().int().min(1).max(3650).nullable().optional(),
});

export type SuggestedProductDefaults = z.infer<typeof productDefaultsSchema>;

export type SuggestProductDefaultsResult =
	| { ok: true; defaults: SuggestedProductDefaults }
	| { ok: false; errorCode: "rate_limited" | "failed" };

export function parseProductDefaultsJson(
	rawContent: string,
): SuggestedProductDefaults {
	const parsed: unknown = JSON.parse(stripJsonFences(rawContent));
	return productDefaultsSchema.parse(parsed);
}

/**
 * Suggests storage location, category, unit, and typical shelf-life days for a
 * custom product name/brand. Never includes household identifiers.
 */
export async function suggestProductDefaults(
	ctx: Ctx,
	params: { name: string; brand?: string; locale?: "en" | "fr" },
): Promise<SuggestProductDefaultsResult> {
	const limit = aiAssistantRateLimiter.check(ctx.householdId);
	if (!limit.allowed) return { ok: false, errorCode: "rate_limited" };

	const system = `You suggest realistic storage and shelf-life defaults for a household pantry catalog product.
Respond strictly with valid JSON (no markdown fences):
{
  "kind": "food" | "drink" | "cleaning" | "hygiene" | "household" | "pet" | "other",
  "category": "short lowercase category like dairy, produce, dry, spice, beverage or null",
  "defaultLocation": "pantry" | "fridge" | "freezer" | "counter",
  "defaultUnit": "g" | "kg" | "ml" | "cl" | "l" | "pcs" | null,
  "shelfLifePantry": number_of_days_or_null,
  "shelfLifeFridge": number_of_days_or_null,
  "shelfLifeFreezer": number_of_days_or_null,
  "shelfLifeOpened": number_of_days_or_null
}
Use null for inapplicable storage locations or non-perishable items without a meaningful limit.`;

	const user = params.brand?.trim()
		? `Product: ${params.name.trim()} (Brand: ${params.brand.trim()})`
		: `Product: ${params.name.trim()}`;

	try {
		const raw = await callAnthropicMessages({
			system,
			user,
			maxTokens: 1024,
			timeoutMs: 12_000,
		});
		if (!raw) return { ok: false, errorCode: "failed" };
		return { ok: true, defaults: parseProductDefaultsJson(raw) };
	} catch (error) {
		console.error("Failed to suggest product defaults:", error);
		return { ok: false, errorCode: "failed" };
	}
}
