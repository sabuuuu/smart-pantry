import { describe, expect, it } from "vitest";
import { parseGroceryItemsJson } from "./grocery-text-parser";

describe("parseGroceryItemsJson", () => {
	it("parses valid grocery items and strips markdown fences", () => {
		const raw =
			'```json\n{"items":[{"name":"Eggs","quantity":"6","unit":"pcs","location":"fridge","expiresInDays":10,"kind":"food"},{"name":"Paper towels"}]}\n```';
		expect(parseGroceryItemsJson(raw)).toEqual([
			{
				name: "Eggs",
				quantity: "6",
				unit: "pcs",
				location: "fridge",
				expiresInDays: 10,
				kind: "food",
			},
			{
				name: "Paper towels",
				location: "pantry",
				kind: "food",
			},
		]);
	});

	it("returns an empty array when items is empty", () => {
		expect(parseGroceryItemsJson('{"items":[]}')).toEqual([]);
	});
});
