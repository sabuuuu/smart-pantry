import { describe, expect, it } from "vitest";
import { parseIngredientLines } from "./recipe-service";

describe("parseIngredientLines", () => {
	it("parses single and multiline ingredients", () => {
		const text = `
400g spaghetti
2 lemons

50g butter
parmesan
  salt
black pepper
`;
		const lines = parseIngredientLines(text);
		expect(lines).toEqual([
			"400g spaghetti",
			"2 lemons",
			"50g butter",
			"parmesan",
			"salt",
			"black pepper",
		]);
	});

	it("returns empty array for whitespace-only input", () => {
		expect(parseIngredientLines("   \n\n  \t ")).toEqual([]);
	});

	it("handles CRLF windows line endings", () => {
		const text = "item 1\r\nitem 2\r\n\r\nitem 3";
		expect(parseIngredientLines(text)).toEqual(["item 1", "item 2", "item 3"]);
	});
});
