import { describe, expect, it } from "vitest";
import type { ShoppingItemWithProduct } from "../types";
import { groupShoppingItems } from "./group-shopping";

function makeItem(
	overrides: Partial<ShoppingItemWithProduct>,
): ShoppingItemWithProduct {
	return {
		id: "id-1",
		householdId: "hh-1",
		productId: "p-1",
		label: "Item",
		reason: "manual",
		sourceRecipeId: null,
		sourceRecipeTitle: null,
		quantity: null,
		unit: null,
		isChecked: false,
		addedBy: null,
		checkedBy: null,
		productName: "Item",
		productBrand: null,
		productCategory: null,
		productDefaultLocation: null,
		createdAt: new Date("2026-01-01"),
		checkedAt: null,
		...overrides,
	};
}

describe("groupShoppingItems", () => {
	const items = [
		makeItem({
			id: "1",
			productName: "Milk",
			productCategory: "dairy",
			productDefaultLocation: "fridge",
		}),
		makeItem({
			id: "2",
			productName: "Pasta",
			productCategory: "dry",
			productDefaultLocation: "pantry",
		}),
		makeItem({
			id: "3",
			productName: "Sponges",
			productCategory: null,
			productDefaultLocation: null,
		}),
	];

	it("returns a single flat group in none mode", () => {
		const groups = groupShoppingItems(items, "none");
		expect(groups).toHaveLength(1);
		expect(groups[0]?.items.map((i) => i.id)).toEqual(["1", "2", "3"]);
	});

	it("groups by storage location with fridge first and uncategorized last", () => {
		const groups = groupShoppingItems(items, "location");
		expect(groups.map((g) => g.key)).toEqual(["fridge", "pantry", "__other__"]);
	});

	it("groups by category alphabetically with uncategorized last", () => {
		const groups = groupShoppingItems(items, "category");
		expect(groups.map((g) => g.key)).toEqual(["dairy", "dry", "__other__"]);
	});
});
