import { type Ctx, findHouseholdById } from "~/features/household/server";
import {
	findExpiringPantryItems,
	getDaysUntilExpiry,
} from "~/features/pantry/server";
import {
	getHouseholdReadiness,
	getMissingForRecipe,
} from "~/features/recipes/server";
import { DEFAULT_LOCALE, type Locale } from "~/shared/i18n";
import type { DigestExpiringItem, DigestRecipe, MorningDigest } from "../types";
import { formatMorningDigest } from "./digest-formatter";

export type GenerateDigestOptions = {
	readonly locale?: Locale;
	readonly maxRecipes?: number;
	readonly maxExpiringDays?: number;
	readonly today?: string;
};

/**
 * Generates the morning digest for a household.
 *
 * One pass combining tonight's recipe readiness with expiring pantry items,
 * producing localized structured data, markdown, and email-ready HTML.
 */
export async function generateMorningDigest(
	ctx: Ctx,
	options: GenerateDigestOptions = {},
): Promise<MorningDigest> {
	const locale = options.locale ?? DEFAULT_LOCALE;
	const today = options.today ?? new Date().toISOString().slice(0, 10);
	const maxRecipes = options.maxRecipes ?? 3;
	const maxExpiringDays = options.maxExpiringDays ?? 3;

	// 1. Fetch household info
	const household = await findHouseholdById(ctx);
	const householdName = household?.name ?? "Kitchen";

	// 2. Fetch recipe readiness and missing ingredients for top recipes
	const readinessList = await getHouseholdReadiness(ctx);

	const ready = readinessList
		.filter((r) => r.verdict === "ready")
		.sort((a, b) => {
			if (a.isFavourite !== b.isFavourite) return a.isFavourite ? -1 : 1;
			if (a.prepMinutes != null && b.prepMinutes != null) {
				return a.prepMinutes - b.prepMinutes;
			}
			return a.title.localeCompare(b.title);
		});

	const almost = readinessList
		.filter((r) => r.verdict === "almost")
		.sort((a, b) => {
			if (a.isFavourite !== b.isFavourite) return a.isFavourite ? -1 : 1;
			if (a.missingCount !== b.missingCount) {
				return a.missingCount - b.missingCount;
			}
			return a.title.localeCompare(b.title);
		});

	const readyRecipes: DigestRecipe[] = ready.slice(0, maxRecipes).map((r) => ({
		id: r.recipeId,
		title: r.title,
		prepMinutes: r.prepMinutes,
		isFavourite: r.isFavourite,
		verdict: "ready",
		missingCount: 0,
		missingIngredients: [],
	}));

	const almostRecipes: DigestRecipe[] = await Promise.all(
		almost.slice(0, maxRecipes).map(async (r) => {
			const missing = await getMissingForRecipe(ctx, r.recipeId);
			const missingIngredients = missing
				.map((m) => m.productName ?? m.rawText)
				.filter(Boolean);
			return {
				id: r.recipeId,
				title: r.title,
				prepMinutes: r.prepMinutes,
				isFavourite: r.isFavourite,
				verdict: "almost",
				missingCount: r.missingCount,
				missingIngredients,
			};
		}),
	);

	// 3. Fetch expiring pantry items
	const expiringRows = await findExpiringPantryItems(ctx, {
		maxDays: maxExpiringDays,
	});

	const expiringItems: DigestExpiringItem[] = [];
	let expiredItemsCount = 0;
	let expiringSoonCount = 0;

	for (const row of expiringRows) {
		if (!row.item.expiresAt) continue;
		const days = getDaysUntilExpiry(row.item.expiresAt, today);
		if (days == null) continue;

		let category: "expired" | "today" | "urgent";
		if (days < 0) {
			category = "expired";
			expiredItemsCount++;
		} else if (days === 0) {
			category = "today";
			expiringSoonCount++;
		} else {
			category = "urgent";
			expiringSoonCount++;
		}

		expiringItems.push({
			id: row.item.id,
			productId: row.product.id,
			name: row.product.name,
			expiresAt: row.item.expiresAt,
			daysUntilExpiry: days,
			category,
		});
	}

	const counts = {
		readyRecipesCount: ready.length,
		almostRecipesCount: almost.length,
		expiredItemsCount,
		expiringSoonCount,
	};

	// 4. Format outputs
	const formatted = formatMorningDigest({
		householdName,
		date: today,
		locale,
		readyRecipes,
		almostRecipes,
		expiringItems,
		counts,
	});

	return {
		householdId: ctx.householdId,
		householdName,
		date: today,
		locale,
		headline: formatted.headline,
		summary: formatted.summary,
		readyRecipes,
		almostRecipes,
		expiringItems,
		counts,
		text: formatted.text,
		markdown: formatted.markdown,
		html: formatted.html,
	};
}
