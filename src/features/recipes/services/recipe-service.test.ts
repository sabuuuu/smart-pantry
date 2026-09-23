import { describe, expect, it } from "vitest";
import { composeIngredientLine } from "./recipe-service";

describe("composeIngredientLine", () => {
	it("joins quantity, unit and name in reading order", () => {
		expect(
			composeIngredientLine({ name: "farine", quantity: "200", unit: "g" }),
		).toBe("200 g farine");
	});

	it("drops the parts that were left blank", () => {
		expect(composeIngredientLine({ name: "sel" })).toBe("sel");
		expect(composeIngredientLine({ name: "oeufs", quantity: "3" })).toBe(
			"3 oeufs",
		);
		expect(composeIngredientLine({ name: "lait", unit: "ml" })).toBe("ml lait");
	});

	it("trims each part so a stray space does not double up", () => {
		expect(
			composeIngredientLine({
				name: "  tomates  ",
				quantity: " 4 ",
				unit: "  ",
			}),
		).toBe("4 tomates");
	});
});
