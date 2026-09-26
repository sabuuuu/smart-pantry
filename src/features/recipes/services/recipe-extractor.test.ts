import { describe, expect, it } from "vitest";
import {
	extractRecipeFromJsonLd,
	parseIsoDuration,
	parseRecipeYield,
	parseStructuredIngredient,
} from "./recipe-extractor";

describe("parseIsoDuration", () => {
	it("parses standard ISO 8601 durations", () => {
		expect(parseIsoDuration("PT15M")).toBe(15);
		expect(parseIsoDuration("PT1H")).toBe(60);
		expect(parseIsoDuration("PT1H30M")).toBe(90);
		expect(parseIsoDuration("P0DT0H45M")).toBe(45);
	});

	it("parses text durations", () => {
		expect(parseIsoDuration("25 min")).toBe(25);
		expect(parseIsoDuration("30 minutes")).toBe(30);
	});

	it("returns null for invalid durations", () => {
		expect(parseIsoDuration(null)).toBeNull();
		expect(parseIsoDuration("")).toBeNull();
		expect(parseIsoDuration("unknown")).toBeNull();
	});
});

describe("parseRecipeYield", () => {
	it("parses single numbers or strings", () => {
		expect(parseRecipeYield(4)).toBe(4);
		expect(parseRecipeYield("4 servings")).toBe(4);
		expect(parseRecipeYield("6 personnes")).toBe(6);
		expect(parseRecipeYield(["2", "4"])).toBe(2);
	});
});

describe("parseStructuredIngredient", () => {
	it("parses quantity, unit, name and optional flag", () => {
		const res = parseStructuredIngredient("400 g de spaghettis (optionnel)");
		expect(res).toEqual({
			name: "spaghettis",
			quantity: "400",
			unit: "g",
			optional: true,
		});
	});

	it("parses ingredients without unit", () => {
		const res = parseStructuredIngredient("2 citrons");
		expect(res?.name).toBe("citrons");
		expect(res?.quantity).toBe("2");
	});

	it("parses plain ingredients", () => {
		const res = parseStructuredIngredient("Sel et poivre");
		expect(res?.name).toBe("Sel et poivre");
	});
});

describe("extractRecipeFromJsonLd", () => {
	it("extracts recipe from single JSON-LD block", () => {
		const html = `
			<!DOCTYPE html>
			<html>
			<head>
				<script type="application/ld+json">
				{
					"@context": "https://schema.org",
					"@type": "Recipe",
					"name": "Pâtes au thon",
					"prepTime": "PT10M",
					"cookTime": "PT15M",
					"recipeYield": "4",
					"recipeIngredient": [
						"400 g de spaghettis",
						"1 boîte de thon",
						"200 g de sauce tomate"
					],
					"recipeInstructions": [
						"Faire bouillir l'eau",
						"Mélanger avec le thon"
					]
				}
				</script>
			</head>
			<body>Content</body>
			</html>
		`;

		const recipe = extractRecipeFromJsonLd(html, "https://example.com/recipe");
		expect(recipe).not.toBeNull();
		expect(recipe?.title).toBe("Pâtes au thon");
		expect(recipe?.prepMinutes).toBe(10);
		expect(recipe?.servings).toBe(4);
		expect(recipe?.ingredients).toHaveLength(3);
		expect(recipe?.ingredients[0]?.name).toBe("spaghettis");
		expect(recipe?.instructions).toContain("Faire bouillir l'eau");
	});

	it("extracts recipe from @graph array", () => {
		const html = `
			<script type="application/ld+json">
			{
				"@context": "https://schema.org",
				"@graph": [
					{ "@type": "WebSite", "name": "CookingSite" },
					{
						"@type": "Recipe",
						"name": "Lemon Pasta",
						"recipeIngredient": ["200g pasta", "1 lemon"]
					}
				]
			}
			</script>
		`;

		const recipe = extractRecipeFromJsonLd(html);
		expect(recipe?.title).toBe("Lemon Pasta");
		expect(recipe?.ingredients).toHaveLength(2);
	});

	it("returns null when no Recipe JSON-LD is found", () => {
		const html = `<html><head><title>No Recipe</title></head></html>`;
		expect(extractRecipeFromJsonLd(html)).toBeNull();
	});
});
