import { describe, expect, it } from "vitest";
import { filterValidHighConfidenceMatches } from "./auto-map-service";

describe("filterValidHighConfidenceMatches", () => {
	const allowed = new Map<string, ReadonlySet<string>>([
		["ing-1", new Set(["prod-eggs", "prod-milk"])],
		["ing-2", new Set(["prod-flour"])],
	]);

	it("accepts only high-confidence matches present in the allowed candidate set", () => {
		const raw = JSON.stringify({
			matches: [
				{
					ingredientId: "ing-1",
					productId: "prod-eggs",
					confidence: "high",
				},
				{
					ingredientId: "ing-2",
					productId: "prod-flour",
					confidence: "medium",
				},
			],
		});
		expect(filterValidHighConfidenceMatches(raw, allowed)).toEqual([
			{ ingredientId: "ing-1", productId: "prod-eggs" },
		]);
	});

	it("rejects hallucinated product IDs and strips markdown fences", () => {
		const raw =
			'```json\n{"matches":[{"ingredientId":"ing-1","productId":"invented-id","confidence":"high"},{"ingredientId":"ing-2","productId":"prod-eggs","confidence":"high"}]}\n```';
		expect(filterValidHighConfidenceMatches(raw, allowed)).toEqual([]);
	});
});
