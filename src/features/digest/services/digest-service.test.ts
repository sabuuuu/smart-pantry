import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Ctx } from "~/features/household/server";
import { formatMorningDigest } from "./digest-formatter";
import { generateMorningDigest } from "./digest-service";

vi.mock("~/features/household/server", () => ({
	findHouseholdById: vi.fn(),
}));

vi.mock("~/features/recipes/server", () => ({
	getHouseholdReadiness: vi.fn(),
	getMissingForRecipe: vi.fn(),
}));

vi.mock("~/features/pantry/server", () => ({
	findExpiringPantryItems: vi.fn(),
	getDaysUntilExpiry: vi.fn(
		(expiresAt: string, today: string): number | null => {
			const target = new Date(expiresAt).getTime();
			const current = new Date(today).getTime();
			return Math.round((target - current) / (1000 * 60 * 60 * 24));
		},
	),
}));

import { findHouseholdById } from "~/features/household/server";
import { findExpiringPantryItems } from "~/features/pantry/server";
import {
	getHouseholdReadiness,
	getMissingForRecipe,
} from "~/features/recipes/server";

const mockCtx: Ctx = {
	userId: "user-1",
	householdId: "household-1",
	role: "owner",
};

describe("formatMorningDigest", () => {
	it("formats english digest with ready and expiring items", () => {
		const formatted = formatMorningDigest({
			householdName: "Flat 4B",
			date: "2026-10-03",
			locale: "en",
			readyRecipes: [
				{
					id: "r-1",
					title: "Pasta with Tuna",
					prepMinutes: 15,
					isFavourite: true,
					verdict: "ready",
					missingCount: 0,
					missingIngredients: [],
				},
			],
			almostRecipes: [
				{
					id: "r-2",
					title: "Chicken Tagine",
					prepMinutes: 40,
					isFavourite: false,
					verdict: "almost",
					missingCount: 2,
					missingIngredients: ["Carrots", "Cilantro"],
				},
			],
			expiringItems: [
				{
					id: "p-1",
					productId: "prod-1",
					name: "Milk",
					expiresAt: "2026-10-02",
					daysUntilExpiry: -1,
					category: "expired",
				},
				{
					id: "p-2",
					productId: "prod-2",
					name: "Cheese",
					expiresAt: "2026-10-03",
					daysUntilExpiry: 0,
					category: "today",
				},
				{
					id: "p-3",
					productId: "prod-3",
					name: "Yogurt",
					expiresAt: "2026-10-05",
					daysUntilExpiry: 2,
					category: "urgent",
				},
			],
			counts: {
				readyRecipesCount: 1,
				almostRecipesCount: 1,
				expiredItemsCount: 1,
				expiringSoonCount: 2,
			},
		});

		expect(formatted.headline).toContain("Pasta with Tuna is ready to cook");
		expect(formatted.summary).toContain("Tonight: Pasta with Tuna is ready");
		expect(formatted.summary).toContain("3 items expiring soon");
		expect(formatted.markdown).toContain("# 🌅 Morning Briefing — Flat 4B");
		expect(formatted.markdown).toContain("Pasta with Tuna (15 min)");
		expect(formatted.markdown).toContain("Chicken Tagine");
		expect(formatted.markdown).toContain("Milk");
		expect(formatted.html).toContain("<!DOCTYPE html>");
		expect(formatted.html).toContain("Pasta with Tuna (15 min)");
		expect(formatted.html).toContain("#F0E7D5");
	});

	it("formats french digest correctly", () => {
		const formatted = formatMorningDigest({
			householdName: "Appart 4B",
			date: "2026-10-03",
			locale: "fr",
			readyRecipes: [
				{
					id: "r-1",
					title: "Pâtes au thon",
					prepMinutes: 15,
					isFavourite: true,
					verdict: "ready",
					missingCount: 0,
					missingIngredients: [],
				},
			],
			almostRecipes: [],
			expiringItems: [
				{
					id: "p-1",
					productId: "prod-1",
					name: "Fromage",
					expiresAt: "2026-10-05",
					daysUntilExpiry: 2,
					category: "urgent",
				},
			],
			counts: {
				readyRecipesCount: 1,
				almostRecipesCount: 0,
				expiredItemsCount: 0,
				expiringSoonCount: 1,
			},
		});

		expect(formatted.headline).toContain("Pâtes au thon est prêt à cuisiner");
		expect(formatted.summary).toContain("Ce soir : Pâtes au thon est prêt");
		expect(formatted.summary).toContain("1 article périme bientôt");
		expect(formatted.markdown).toContain("Briefing du matin — Appart 4B");
		expect(formatted.markdown).toContain("Pâtes au thon (15 min)");
		expect(formatted.markdown).toContain("périme dans 2 jours");
	});

	it("formats empty state when no recipes or items are expiring", () => {
		const formatted = formatMorningDigest({
			householdName: "Quiet Home",
			date: "2026-10-03",
			locale: "en",
			readyRecipes: [],
			almostRecipes: [],
			expiringItems: [],
			counts: {
				readyRecipesCount: 0,
				almostRecipesCount: 0,
				expiredItemsCount: 0,
				expiringSoonCount: 0,
			},
		});

		expect(formatted.summary).toBe("Kitchen is calm today.");
		expect(formatted.markdown).toContain(
			"No recipes are fully ready right now.",
		);
		expect(formatted.markdown).toContain(
			"No items expiring soon. Everything looks fresh!",
		);
	});
});

describe("generateMorningDigest", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("fetches and coordinates household readiness and pantry expiry", async () => {
		vi.mocked(findHouseholdById).mockResolvedValueOnce({
			id: "household-1",
			name: "Chez Nous",
			createdBy: "user-1",
			createdAt: new Date(),
			updatedAt: new Date(),
		});

		vi.mocked(getHouseholdReadiness).mockResolvedValueOnce([
			{
				recipeId: "r-1",
				title: "Pâtes au thon",
				prepMinutes: 15,
				servings: 2,
				isFavourite: true,
				totalIngredients: 4,
				requiredCount: 4,
				missingCount: 0,
				lowCount: 0,
				expiredCount: 0,
				unknownCount: 0,
				verdict: "ready",
			},
			{
				recipeId: "r-2",
				title: "Tajine",
				prepMinutes: 45,
				servings: 4,
				isFavourite: false,
				totalIngredients: 6,
				requiredCount: 5,
				missingCount: 1,
				lowCount: 0,
				expiredCount: 0,
				unknownCount: 0,
				verdict: "almost",
			},
		]);

		vi.mocked(getMissingForRecipe).mockResolvedValueOnce([
			{
				ingredientId: "ing-1",
				rawText: "2 carottes",
				productId: "prod-carotte",
				productName: "Carottes",
				isStaple: false,
				verdict: "missing",
			},
		]);

		vi.mocked(findExpiringPantryItems).mockResolvedValueOnce([
			{
				item: {
					id: "pi-1",
					householdId: "household-1",
					productId: "prod-lait",
					location: "fridge",
					status: "in_stock",
					quantity: null,
					unit: null,
					barcode: null,
					note: null,
					openedAt: null,
					expiresAt: "2026-10-04",
					sealedExpiresAt: null,
					createdAt: new Date(),
					updatedAt: new Date(),
				},
				product: {
					id: "prod-lait",
					householdId: null,
					kind: "food",
					category: "dairy",
					name: "Lait demi-écrémé",
					nameNorm: "lait demi ecreme",
					brand: null,
					imageUrl: null,
					defaultUnit: null,
					defaultLocation: "fridge",
					shelfLifePantry: null,
					shelfLifeFridge: 7,
					shelfLifeFreezer: null,
					shelfLifeOpened: 3,
					isStaple: false,
					createdAt: new Date(),
					updatedAt: new Date(),
				},
			},
		]);

		const digest = await generateMorningDigest(mockCtx, {
			locale: "fr",
			today: "2026-10-03",
		});

		expect(digest.householdName).toBe("Chez Nous");
		expect(digest.readyRecipes).toHaveLength(1);
		expect(digest.readyRecipes[0]?.title).toBe("Pâtes au thon");
		expect(digest.almostRecipes).toHaveLength(1);
		expect(digest.almostRecipes[0]?.missingIngredients).toEqual(["Carottes"]);
		expect(digest.expiringItems).toHaveLength(1);
		expect(digest.expiringItems[0]?.name).toBe("Lait demi-écrémé");
		expect(digest.expiringItems[0]?.daysUntilExpiry).toBe(1);
		expect(digest.counts.readyRecipesCount).toBe(1);
		expect(digest.counts.almostRecipesCount).toBe(1);
		expect(digest.counts.expiringSoonCount).toBe(1);
	});
});
