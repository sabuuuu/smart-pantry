import { describe, expect, it } from "vitest";
import { filterValidWeekPlan } from "./meal-plan-ai-service";

describe("filterValidWeekPlan", () => {
	const emptyDates = new Set(["2026-12-28", "2026-12-29"]);
	const allowedRecipes = new Set(["rec-1", "rec-2"]);

	it("keeps only valid empty dates and household recipe IDs, deduplicating dates", () => {
		const raw = JSON.stringify({
			plan: [
				{ plannedDate: "2026-12-28", recipeId: "rec-1" },
				{ plannedDate: "2026-12-28", recipeId: "rec-2" },
				{ plannedDate: "2026-12-30", recipeId: "rec-2" },
				{ plannedDate: "2026-12-29", recipeId: "invented-id" },
			],
		});
		expect(filterValidWeekPlan(raw, emptyDates, allowedRecipes)).toEqual([
			{ plannedDate: "2026-12-28", recipeId: "rec-1" },
		]);
	});
});
