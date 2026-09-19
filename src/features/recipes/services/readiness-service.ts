import type { Ctx } from "~/features/household";
import {
	findHouseholdReadiness,
	findRecipeMissingIngredients,
} from "../db/readiness-queries";
import type {
	IngredientVerdict,
	MissingIngredient,
	RecipeReadinessItem,
	RecipeReadinessVerdict,
} from "../types";

export type StockInfo = {
	hasInStock: boolean;
	hasLow: boolean;
	hasOut: boolean;
	expiresAt?: string | null;
};

/**
 * Pure verdict derivation logic matching docs/DATA-MODEL.md § The readiness engine.
 */
export function computeIngredientVerdict(params: {
	productId: string | null;
	isStaple: boolean;
	stock?: StockInfo | null;
	today?: string;
}): IngredientVerdict {
	const { productId, isStaple, stock } = params;
	const today = params.today ?? new Date().toISOString().slice(0, 10);

	// 1. Unmapped ingredients yield unknown, never missing (D13)
	if (!productId) {
		return "unknown";
	}

	const hasInStock = Boolean(stock?.hasInStock);
	const hasLow = Boolean(stock?.hasLow);
	const hasOut = Boolean(stock?.hasOut);

	// 2. Staples assumed present unless marked out (D6)
	if (isStaple && !hasOut) {
		return "have";
	}
	if (isStaple && hasOut && !hasInStock && !hasLow) {
		return "missing";
	}

	// 3. No pantry row or all marked out
	if (!stock || (!hasInStock && !hasLow)) {
		return "missing";
	}

	// 4. Expired before today
	if (stock.expiresAt && stock.expiresAt < today) {
		return "expired";
	}

	// 5. Low stock
	if (hasLow && !hasInStock) {
		return "low";
	}

	// 6. Otherwise present
	return "have";
}

/**
 * Derives recipe verdict from missingCount:
 * - ready: 0 missing
 * - almost: 1–2 missing
 * - no: 3+ missing
 */
export function computeRecipeVerdict(
	missingCount: number,
): RecipeReadinessVerdict {
	if (missingCount <= 0) return "ready";
	if (missingCount <= 2) return "almost";
	return "no";
}

/**
 * Fetches household recipe readiness in a single database round-trip.
 */
export async function getHouseholdReadiness(
	ctx: Ctx,
	options: { maxMinutes?: number } = {},
): Promise<RecipeReadinessItem[]> {
	return findHouseholdReadiness(ctx, options);
}

/**
 * Fetches missing required ingredients for a given recipe.
 */
export async function getMissingForRecipe(
	ctx: Ctx,
	recipeId: string,
): Promise<MissingIngredient[]> {
	return findRecipeMissingIngredients(ctx, recipeId);
}
