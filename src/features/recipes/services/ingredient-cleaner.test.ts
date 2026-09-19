import { describe, expect, it } from "vitest";
import { extractSearchTermFromIngredient } from "./ingredient-cleaner";

describe("extractSearchTermFromIngredient", () => {
	it("extracts clean ingredient names from quantities and units", () => {
		expect(extractSearchTermFromIngredient("400g spaghetti")).toBe("spaghetti");
		expect(extractSearchTermFromIngredient("400 g de spaghettis")).toBe(
			"spaghettis",
		);
		expect(extractSearchTermFromIngredient("2 lemons")).toBe("lemons");
		expect(extractSearchTermFromIngredient("2 gousses d'ail")).toBe("ail");
		expect(extractSearchTermFromIngredient("50ml olive oil")).toBe("olive oil");
		expect(extractSearchTermFromIngredient("1 c. à soupe de sel")).toBe("sel");
		expect(extractSearchTermFromIngredient("1 tbsp of butter")).toBe("butter");
		expect(extractSearchTermFromIngredient("parmesan")).toBe("parmesan");
	});

	it("handles fractions and decimals", () => {
		expect(extractSearchTermFromIngredient("1/2 onion")).toBe("onion");
		expect(extractSearchTermFromIngredient("1.5 kg flour")).toBe("flour");
		expect(extractSearchTermFromIngredient("1,5 kg farine")).toBe("farine");
	});

	it("falls back gracefully when text is minimal", () => {
		expect(extractSearchTermFromIngredient("oil")).toBe("oil");
		expect(extractSearchTermFromIngredient("")).toBe("");
	});
});
