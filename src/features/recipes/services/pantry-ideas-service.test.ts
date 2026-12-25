import { describe, expect, it } from "vitest";
import {
	buildPantryIdeasPrompt,
	parsePantryIdeasJson,
	selectCookableIngredients,
} from "./pantry-ideas-service";

describe("selectCookableIngredients", () => {
	const today = "2026-12-25";

	it("excludes out, non-edible, and expired items and prioritizes expiring soon", () => {
		const result = selectCookableIngredients(
			[
				{
					item: { status: "in_stock", expiresAt: "2026-12-24" },
					product: { name: "Old Milk", kind: "drink", isStaple: false },
				},
				{
					item: { status: "out", expiresAt: "2026-12-30" },
					product: { name: "Eggs", kind: "food", isStaple: false },
				},
				{
					item: { status: "in_stock", expiresAt: null },
					product: { name: "Bleach", kind: "cleaning", isStaple: false },
				},
				{
					item: { status: "in_stock", expiresAt: null },
					product: { name: "Salt", kind: "food", isStaple: true },
				},
				{
					item: { status: "low", expiresAt: "2026-12-27" },
					product: { name: "Tomatoes", kind: "food", isStaple: false },
				},
				{
					item: { status: "in_stock", expiresAt: "2027-02-01" },
					product: { name: "Pasta", kind: "food", isStaple: false },
				},
			],
			today,
		);

		expect(result.map((i) => i.name)).toEqual(["Tomatoes", "Pasta", "Salt"]);
		expect(result[0]?.daysUntilExpiry).toBe(2);
	});

	it("deduplicates products stored in multiple locations", () => {
		const result = selectCookableIngredients(
			[
				{
					item: { status: "in_stock", expiresAt: "2026-12-30" },
					product: { name: "Cheese", kind: "food", isStaple: false },
				},
				{
					item: { status: "in_stock", expiresAt: "2027-01-10" },
					product: { name: "cheese", kind: "food", isStaple: false },
				},
			],
			today,
		);
		expect(result).toHaveLength(1);
	});
});

describe("parsePantryIdeasJson", () => {
	it("parses valid JSON wrapped in markdown code fences", () => {
		const raw = `\`\`\`json
{
  "recipes": [
    {
      "title": "Quick Tomato Pasta",
      "prepMinutes": 15,
      "servings": 2,
      "summary": "Fast pantry pasta using fresh tomatoes.",
      "usesExpiring": ["Tomatoes"],
      "ingredients": [{ "name": "Pasta", "quantity": "200", "unit": "g" }],
      "missingExtras": [],
      "instructions": "1. Boil pasta. 2. Toss with tomatoes."
    }
  ]
}
\`\`\``;
		const ideas = parsePantryIdeasJson(raw);
		expect(ideas).toHaveLength(1);
		expect(ideas[0]?.title).toBe("Quick Tomato Pasta");
	});

	it("throws on malformed payloads", () => {
		expect(() => parsePantryIdeasJson('{"recipes":[]}')).toThrow();
		expect(() => parsePantryIdeasJson("not json")).toThrow();
	});
});

describe("buildPantryIdeasPrompt", () => {
	it("includes language, maxMinutes, and expiring tags", () => {
		const { system, user } = buildPantryIdeasPrompt({
			ingredients: [
				{
					name: "Courgette",
					status: "low",
					isStaple: false,
					daysUntilExpiry: 2,
				},
			],
			maxMinutes: 25,
			prioritizeExpiring: true,
			locale: "fr",
		});

		expect(system).toContain("French");
		expect(system).toContain("25 minutes");
		expect(user).toContain("Courgette [expires in 2d, low]");
	});
});
