import { describe, expect, it } from "vitest";
import { parseSubstitutionsJson } from "./substitutions-service";

describe("parseSubstitutionsJson", () => {
	it("parses valid substitution suggestions with optional markdown fences", () => {
		const raw =
			'```json\n{"substitutions":[{"missing":"Crème fraîche","substitute":"Plain yogurt + splash of milk","note":"Stir in off the heat"}]}\n```';
		expect(parseSubstitutionsJson(raw)).toEqual([
			{
				missing: "Crème fraîche",
				substitute: "Plain yogurt + splash of milk",
				note: "Stir in off the heat",
			},
		]);
	});

	it("returns an empty array when no swaps apply", () => {
		expect(parseSubstitutionsJson('{"substitutions":[]}')).toEqual([]);
	});
});
