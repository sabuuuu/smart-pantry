import { describe, expect, it } from "vitest";
import type { PantryItemDetail } from "../types";
import { filterAndSortPantry, hasActivePantryFilter } from "./pantry-filter";

function makeItem(overrides: Partial<PantryItemDetail>): PantryItemDetail {
	return {
		id: "id-1",
		householdId: "hh-1",
		productId: "p-1",
		productHouseholdId: null,
		productName: "Pasta",
		productBrand: null,
		productKind: "food",
		productCategory: "dry",
		isStaple: false,
		location: "pantry",
		status: "in_stock",
		quantity: null,
		unit: null,
		openedAt: null,
		expiresAt: null,
		barcode: null,
		note: null,
		updatedAt: new Date("2026-01-01"),
		daysUntilExpiry: null,
		isExpired: false,
		isExpiringSoon: false,
		collections: [],
		...overrides,
	};
}

describe("filterAndSortPantry", () => {
	const items = [
		makeItem({
			id: "1",
			productName: "Crème fraîche",
			productBrand: "Elle",
			location: "fridge",
			status: "low",
			daysUntilExpiry: 2,
			isExpiringSoon: true,
			collections: ["Cuisine"],
		}),
		makeItem({
			id: "2",
			productName: "Pâtes",
			location: "pantry",
			status: "in_stock",
			daysUntilExpiry: null,
		}),
		makeItem({
			id: "3",
			productName: "Poulet",
			location: "freezer",
			status: "out",
			daysUntilExpiry: -1,
			isExpired: true,
		}),
	];

	it("matches search query accent-insensitively across name, brand, and collections", () => {
		expect(
			filterAndSortPantry(items, {
				query: "creme",
				location: "all",
				status: "all",
				sortBy: "name",
			}).map((i) => i.id),
		).toEqual(["1"]);

		expect(
			filterAndSortPantry(items, {
				query: "cuisine",
				location: "all",
				status: "all",
				sortBy: "name",
			}).map((i) => i.id),
		).toEqual(["1"]);
	});

	it("filters by location and expiring status", () => {
		expect(
			filterAndSortPantry(items, {
				query: "",
				location: "freezer",
				status: "all",
				sortBy: "name",
			}).map((i) => i.id),
		).toEqual(["3"]);

		expect(
			filterAndSortPantry(items, {
				query: "",
				location: "all",
				status: "expiring",
				sortBy: "name",
			}).map((i) => i.id),
		).toEqual(["1", "3"]);
	});

	it("sorts by expiry with null dates last, and by status urgency", () => {
		expect(
			filterAndSortPantry(items, {
				query: "",
				location: "all",
				status: "all",
				sortBy: "expiry",
			}).map((i) => i.id),
		).toEqual(["3", "1", "2"]);

		expect(
			filterAndSortPantry(items, {
				query: "",
				location: "all",
				status: "all",
				sortBy: "status",
			}).map((i) => i.id),
		).toEqual(["3", "1", "2"]);
	});

	it("reports whether any non-default filter is active", () => {
		expect(
			hasActivePantryFilter({
				query: "",
				location: "all",
				status: "all",
				sortBy: "name",
			}),
		).toBe(false);
		expect(
			hasActivePantryFilter({
				query: "a",
				location: "all",
				status: "all",
				sortBy: "name",
			}),
		).toBe(true);
	});
});
