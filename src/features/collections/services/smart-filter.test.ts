import { describe, expect, it } from "vitest";
import { matchesCollectionFilter, parseCollectionFilter } from "./smart-filter";

describe("parseCollectionFilter", () => {
	it("returns null for null, empty, or invalid shapes", () => {
		expect(parseCollectionFilter(null)).toBeNull();
		expect(parseCollectionFilter({})).toBeNull();
		expect(parseCollectionFilter({ kinds: [] })).toBeNull();
		expect(parseCollectionFilter({ expiringWithinDays: -1 })).toBeNull();
	});

	it("returns normalized filter when at least one rule is set", () => {
		expect(
			parseCollectionFilter({ locations: ["fridge"], expiringWithinDays: 3 }),
		).toEqual({ locations: ["fridge"], expiringWithinDays: 3 });
	});
});

describe("matchesCollectionFilter", () => {
	const milk = {
		productKind: "drink",
		isStaple: false,
		location: "fridge" as const,
		status: "low" as const,
		daysUntilExpiry: 2,
	};
	const salt = {
		productKind: "food",
		isStaple: true,
		location: "pantry" as const,
		status: "in_stock" as const,
		daysUntilExpiry: null,
	};
	const emptyYogurt = {
		productKind: "food",
		isStaple: false,
		location: "fridge" as const,
		status: "out" as const,
		daysUntilExpiry: 1,
	};

	it("combines list rules with OR inside and AND across criteria", () => {
		expect(
			matchesCollectionFilter(milk, {
				kinds: ["food", "drink"],
				locations: ["fridge"],
				statuses: ["low"],
			}),
		).toBe(true);
		expect(
			matchesCollectionFilter(milk, {
				locations: ["pantry"],
				statuses: ["low"],
			}),
		).toBe(false);
	});

	it("filters expiring items and excludes out-of-stock or undated items", () => {
		expect(matchesCollectionFilter(milk, { expiringWithinDays: 3 })).toBe(true);
		expect(matchesCollectionFilter(milk, { expiringWithinDays: 1 })).toBe(
			false,
		);
		expect(matchesCollectionFilter(salt, { expiringWithinDays: 7 })).toBe(
			false,
		);
		expect(
			matchesCollectionFilter(emptyYogurt, { expiringWithinDays: 7 }),
		).toBe(false);
	});

	it("filters by staple flag", () => {
		expect(matchesCollectionFilter(salt, { isStaple: true })).toBe(true);
		expect(matchesCollectionFilter(milk, { isStaple: true })).toBe(false);
	});
});
