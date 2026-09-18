import { describe, expect, it } from "vitest";
import { searchProductsSchema } from "./schema";

describe("searchProductsSchema", () => {
	it("validates valid search input", () => {
		const parsed = searchProductsSchema.parse({
			householdId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
			query: "Sim",
			kind: "food",
			limit: 10,
		});

		expect(parsed.query).toBe("Sim");
		expect(parsed.kind).toBe("food");
		expect(parsed.limit).toBe(10);
	});

	it("trims search query", () => {
		const parsed = searchProductsSchema.parse({
			householdId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
			query: "   spaghetti   ",
		});

		expect(parsed.query).toBe("spaghetti");
		expect(parsed.limit).toBe(20);
	});

	it("rejects empty query", () => {
		expect(() =>
			searchProductsSchema.parse({
				householdId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
				query: "   ",
			}),
		).toThrow();
	});

	it("rejects invalid householdId", () => {
		expect(() =>
			searchProductsSchema.parse({
				householdId: "not-a-uuid",
				query: "Sim",
			}),
		).toThrow();
	});
});
