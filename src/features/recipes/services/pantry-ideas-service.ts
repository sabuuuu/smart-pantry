import { z } from "zod";
import type { Ctx } from "~/features/household";
import {
	findPantryItemsWithProduct,
	getDaysUntilExpiry,
} from "~/features/pantry/server";
import {
	callAnthropicMessages,
	stripJsonFences,
} from "~/shared/lib/anthropic-client";
import { pantryIdeasRateLimiter } from "~/shared/lib/rate-limiter";

const EDIBLE_KINDS = new Set(["food", "drink"]);

export const generatedIdeaSchema = z.object({
	title: z.string().trim().min(1).max(120),
	prepMinutes: z.number().int().min(1).max(240),
	servings: z.number().int().min(1).max(12).default(2),
	summary: z.string().trim().min(1).max(240),
	usesExpiring: z.array(z.string().trim().min(1).max(80)).default([]),
	ingredients: z
		.array(
			z.object({
				name: z.string().trim().min(1).max(120),
				quantity: z.string().trim().max(20).nullable().optional(),
				unit: z.string().trim().max(20).nullable().optional(),
				optional: z.boolean().optional(),
			}),
		)
		.min(1)
		.max(25),
	missingExtras: z.array(z.string().trim().min(1).max(80)).default([]),
	instructions: z.string().trim().min(1).max(3000),
});

const ideasPayloadSchema = z.object({
	recipes: z.array(generatedIdeaSchema).min(1).max(4),
});

const PANTRY_IDEAS_JSON_SCHEMA: Record<string, unknown> = {
	type: "object",
	additionalProperties: false,
	required: ["recipes"],
	properties: {
		recipes: {
			type: "array",
			items: {
				type: "object",
				additionalProperties: false,
				required: [
					"title",
					"prepMinutes",
					"servings",
					"summary",
					"usesExpiring",
					"ingredients",
					"missingExtras",
					"instructions",
				],
				properties: {
					title: { type: "string" },
					prepMinutes: { type: "integer" },
					servings: { type: "integer" },
					summary: { type: "string" },
					usesExpiring: { type: "array", items: { type: "string" } },
					ingredients: {
						type: "array",
						items: {
							type: "object",
							additionalProperties: false,
							required: ["name", "quantity", "unit", "optional"],
							properties: {
								name: { type: "string" },
								quantity: { type: ["string", "null"] },
								unit: { type: ["string", "null"] },
								optional: { type: "boolean" },
							},
						},
					},
					missingExtras: { type: "array", items: { type: "string" } },
					instructions: { type: "string" },
				},
			},
		},
	},
};

export type GeneratedRecipeIdea = z.infer<typeof generatedIdeaSchema>;

export type SuggestPantryRecipesResult =
	| {
			ok: true;
			ideas: GeneratedRecipeIdea[];
			pantryCount: number;
			expiringCount: number;
	  }
	| {
			ok: false;
			errorCode: "no_stock" | "rate_limited" | "failed";
	  };

export type CookableIngredient = {
	name: string;
	status: "in_stock" | "low";
	isStaple: boolean;
	daysUntilExpiry: number | null;
};

/**
 * Filters pantry rows to edible, non-out, non-expired items. Expiring items
 * are sorted first so the prompt nudges the model to rescue them before waste.
 */
export function selectCookableIngredients(
	rows: Array<{
		item: { status: "in_stock" | "low" | "out"; expiresAt: string | null };
		product: { name: string; kind: string; isStaple: boolean };
	}>,
	today: string = new Date().toISOString().slice(0, 10),
): CookableIngredient[] {
	const selected: CookableIngredient[] = [];
	const seenNames = new Set<string>();

	for (const { item, product } of rows) {
		if (item.status === "out") continue;
		if (!EDIBLE_KINDS.has(product.kind)) continue;

		const daysUntilExpiry = getDaysUntilExpiry(item.expiresAt, today);
		// Skip already-expired items so generated dishes stay safe to cook.
		if (daysUntilExpiry !== null && daysUntilExpiry < 0) continue;

		const key = product.name.trim().toLowerCase();
		if (seenNames.has(key)) continue;
		seenNames.add(key);

		selected.push({
			name: product.name,
			status: item.status,
			isStaple: product.isStaple,
			daysUntilExpiry,
		});
	}

	return selected.sort((a, b) => {
		const aExp =
			a.daysUntilExpiry !== null && a.daysUntilExpiry <= 7
				? a.daysUntilExpiry
				: Number.POSITIVE_INFINITY;
		const bExp =
			b.daysUntilExpiry !== null && b.daysUntilExpiry <= 7
				? b.daysUntilExpiry
				: Number.POSITIVE_INFINITY;
		if (aExp !== bExp) return aExp - bExp;
		if (a.isStaple !== b.isStaple) return a.isStaple ? 1 : -1;
		return a.name.localeCompare(b.name);
	});
}

/** Parses JSON (with optional markdown code fences) into validated ideas. */
export function parsePantryIdeasJson(
	rawContent: string,
): GeneratedRecipeIdea[] {
	const parsed: unknown = JSON.parse(stripJsonFences(rawContent));
	return ideasPayloadSchema.parse(parsed).recipes;
}

export function buildPantryIdeasPrompt(params: {
	ingredients: CookableIngredient[];
	maxMinutes?: number;
	prioritizeExpiring: boolean;
	locale: "en" | "fr";
}): { system: string; user: string } {
	const language = params.locale === "fr" ? "French" : "English";
	const timeConstraint = params.maxMinutes
		? `Each recipe must take ${params.maxMinutes} minutes or less.`
		: "Prefer practical weeknight meals (15–45 minutes).";
	const expiringRule = params.prioritizeExpiring
		? "Strongly prioritize ingredients marked [expires in Xd] so they do not go to waste."
		: "Use any good combination of the available ingredients.";

	const system = `You are a practical home cook helping a household decide what to cook tonight using ONLY what they already have.
Respond strictly in ${language} with valid JSON (no markdown fences, no commentary) matching:
{
  "recipes": [
    {
      "title": "string",
      "prepMinutes": 20,
      "servings": 2,
      "summary": "short one-sentence pitch",
      "usesExpiring": ["ingredient name"],
      "ingredients": [
        { "name": "string", "quantity": "200", "unit": "g", "optional": false }
      ],
      "missingExtras": ["optional pantry tweak if truly helpful"],
      "instructions": "Concise numbered steps separated by newlines"
    }
  ]
}
Return exactly 3 distinct, realistic recipes. ${timeConstraint} ${expiringRule}
Keep missingExtras empty or minimal (max 2 common items). Never invent expired or non-edible items.`;

	const lines = params.ingredients.slice(0, 60).map((ing) => {
		const tags: string[] = [];
		if (ing.daysUntilExpiry !== null && ing.daysUntilExpiry <= 7) {
			tags.push(`expires in ${ing.daysUntilExpiry}d`);
		}
		if (ing.status === "low") tags.push("low");
		if (ing.isStaple) tags.push("staple");
		return tags.length > 0
			? `- ${ing.name} [${tags.join(", ")}]`
			: `- ${ing.name}`;
	});

	return {
		system,
		user: `Available edible pantry items:\n${lines.join("\n")}`,
	};
}

/**
 * Generates 3 meal ideas from the household's current edible, unexpired pantry
 * items using Anthropic Messages API (D27). Prompts carry ingredient names only
 * — never user or household identifiers.
 */
export async function suggestPantryRecipes(
	ctx: Ctx,
	options: {
		maxMinutes?: number;
		prioritizeExpiring?: boolean;
		locale?: "en" | "fr";
	} = {},
): Promise<SuggestPantryRecipesResult> {
	const limit = pantryIdeasRateLimiter.check(ctx.householdId);
	if (!limit.allowed) {
		return { ok: false, errorCode: "rate_limited" };
	}

	const rows = await findPantryItemsWithProduct(ctx);
	const ingredients = selectCookableIngredients(rows);
	if (ingredients.length < 2) {
		return { ok: false, errorCode: "no_stock" };
	}

	const expiringCount = ingredients.filter(
		(i) => i.daysUntilExpiry !== null && i.daysUntilExpiry <= 7,
	).length;

	const { system, user } = buildPantryIdeasPrompt({
		ingredients,
		maxMinutes: options.maxMinutes,
		prioritizeExpiring: options.prioritizeExpiring ?? true,
		locale: options.locale ?? "en",
	});

	try {
		const content = await callAnthropicMessages({
			system,
			user,
			maxTokens: 4096,
			jsonSchema: PANTRY_IDEAS_JSON_SCHEMA,
			timeoutMs: 25_000,
		});
		if (!content) {
			return { ok: false, errorCode: "failed" };
		}

		return {
			ok: true,
			ideas: parsePantryIdeasJson(content),
			pantryCount: ingredients.length,
			expiringCount,
		};
	} catch (error) {
		console.error("Failed to generate pantry recipe ideas:", error);
		return { ok: false, errorCode: "failed" };
	}
}
