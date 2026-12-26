import { describe, expect, it } from "vitest";
import { parseProductDefaultsJson } from "./product-defaults-service";

describe("parseProductDefaultsJson", () => {
	it("parses valid product defaults and strips markdown fences", () => {
		const raw =
			'```json\n{"kind":"food","category":"dairy","defaultLocation":"fridge","defaultUnit":"l","shelfLifePantry":null,"shelfLifeFridge":10,"shelfLifeFreezer":90,"shelfLifeOpened":4}\n```';
		expect(parseProductDefaultsJson(raw)).toEqual({
			kind: "food",
			category: "dairy",
			defaultLocation: "fridge",
			defaultUnit: "l",
			shelfLifePantry: null,
			shelfLifeFridge: 10,
			shelfLifeFreezer: 90,
			shelfLifeOpened: 4,
		});
	});
});
