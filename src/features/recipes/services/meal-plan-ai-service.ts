import { z } from "zod";
import type { Ctx } from "~/features/household";
import { findPantryItemsWithProduct } from "~/features/pantry/server";
import {
	callAnthropicMessages,
	stripJsonFences,
} from "~/shared/lib/anthropic-client";
import { aiAssistantRateLimiter } from "~/shared/lib/rate-limiter";
import {
	findMealPlansInRange,
	insertMealPlanEntry,
} from "../db/meal-plan-queries";
import { selectCookableIngredients } from "./pantry-ideas-service";
import { getHouseholdReadiness } from "./readiness-service";

const planEntrySchema = z.object({
	plannedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
	recipeId: z.string().min(1),
});

const fillWeekResponseSchema = z.object({
	plan: z.array(planEntrySchema).max(7),
});

export type FillWeekResult =
	| { ok: true; addedCount: number }
	| {
			ok: false;
			errorCode: "no_recipes" | "week_full" | "rate_limited" | "failed";
	  };

/**
 * Keeps only assignments whose `plannedDate` is an empty day in this week and
 * whose `recipeId` exists in the household's saved recipes.
 */
export function filterValidWeekPlan(
	rawContent: string,
	emptyDates: ReadonlySet<string>,
	allowedRecipeIds: ReadonlySet<string>,
): Array<{ plannedDate: string; recipeId: string }> {
	const parsed: unknown = JSON.parse(stripJsonFences(rawContent));
	const validated = fillWeekResponseSchema.parse(parsed);
	const accepted: Array<{ plannedDate: string; recipeId: string }> = [];
	const usedDates = new Set<string>();

	for (const entry of validated.plan) {
		if (!emptyDates.has(entry.plannedDate)) continue;
		if (usedDates.has(entry.plannedDate)) continue;
		if (!allowedRecipeIds.has(entry.recipeId)) continue;
		usedDates.add(entry.plannedDate);
		accepted.push({
			plannedDate: entry.plannedDate,
			recipeId: entry.recipeId,
		});
	}

	return accepted;
}

/**
 * Uses Anthropic Messages API to fill empty days in a 7-day meal plan from the
 * household's saved recipes, prioritizing expiring pantry items and ready or
 * almost-ready dishes.
 */
export async function fillWeekMealPlan(
	ctx: Ctx,
	weekDates: string[],
	locale: "en" | "fr" = "en",
): Promise<FillWeekResult> {
	const startDate = weekDates[0];
	const endDate = weekDates[weekDates.length - 1];
	if (!startDate || !endDate) return { ok: false, errorCode: "failed" };

	const limit = aiAssistantRateLimiter.check(ctx.householdId);
	if (!limit.allowed) return { ok: false, errorCode: "rate_limited" };

	const [readiness, existing, pantryRows] = await Promise.all([
		getHouseholdReadiness(ctx),
		findMealPlansInRange(ctx, startDate, endDate),
		findPantryItemsWithProduct(ctx),
	]);

	if (readiness.length === 0) return { ok: false, errorCode: "no_recipes" };

	const occupiedDates = new Set(existing.map((e) => e.plannedDate));
	const emptyDates = weekDates.filter((d) => !occupiedDates.has(d));
	if (emptyDates.length === 0) return { ok: false, errorCode: "week_full" };

	const expiring = selectCookableIngredients(pantryRows)
		.filter((i) => i.daysUntilExpiry !== null && i.daysUntilExpiry <= 7)
		.slice(0, 15);

	const language = locale === "fr" ? "French" : "English";
	const system = `You plan weeknight dinners using ONLY the household's saved recipes.
Respond strictly in valid JSON (no markdown fences, language: ${language}):
{ "plan": [ { "plannedDate": "YYYY-MM-DD", "recipeId": "uuid" } ] }
Rules:
- Only use dates from the provided emptyDates list (at most one recipe per date).
- Only use recipeId values from the provided recipes list.
- Put "ready" recipes and recipes that fit expiring items earlier in the week.
- Aim for variety (avoid repeating the same recipe back-to-back unless very few recipes exist).`;

	const recipeLines = readiness
		.slice(0, 50)
		.map(
			(r) =>
				`- id: "${r.recipeId}", title: "${r.title}", verdict: "${r.verdict}", missing: ${r.missingCount}${r.prepMinutes ? `, minutes: ${r.prepMinutes}` : ""}`,
		)
		.join("\n");

	const expiringLine =
		expiring.length > 0
			? `Expiring soon: ${expiring.map((e) => `${e.name} (${e.daysUntilExpiry}d)`).join(", ")}`
			: "Expiring soon: none";

	try {
		const raw = await callAnthropicMessages({
			system,
			user: `Empty dates to fill:\n${emptyDates.join(", ")}\n\n${expiringLine}\n\nSaved recipes:\n${recipeLines}`,
			maxTokens: 2048,
			timeoutMs: 20_000,
		});
		if (!raw) return { ok: false, errorCode: "failed" };

		const valid = filterValidWeekPlan(
			raw,
			new Set(emptyDates),
			new Set(readiness.map((r) => r.recipeId)),
		);

		for (const entry of valid) {
			await insertMealPlanEntry(ctx, entry.plannedDate, entry.recipeId);
		}

		return { ok: true, addedCount: valid.length };
	} catch (error) {
		console.error("Failed to fill weekly meal plan:", error);
		return { ok: false, errorCode: "failed" };
	}
}
