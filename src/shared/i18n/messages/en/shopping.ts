import { type MessageTree, plural } from "../../types";

export const shopping = {
	title: "Shopping List",
	shortTitle: "Shopping",
	subtitle: "Items to pick up on your way home",
	emptyTitle: "Shopping list is empty",
	emptyBody:
		"Add items manually or tap 'Add missing' from any recipe on the Tonight screen.",
	addItemPlaceholder: "Add an item (e.g. Milk, Eggs)…",
	add: "Add",
	clearChecked: "Clear completed",
	clearing: "Clearing…",
	reasonRecipe: "Recipe: {recipe}",
	reasonManual: "Manual",
	reasonLowStock: "Low stock",
	reasonOut: "Out of stock",
	pantryUpdated: "Added to pantry",
	itemCount: plural({
		one: "{count} item",
		other: "{count} items",
	}),
	toBuy: "To buy",
	completed: "Completed",
	itemAdded: "Item added to list",
	groupNone: "List",
	groupLocation: "Location",
	groupCategory: "Category",
	groupOther: "Other",
	weekMissingAdded: "Week's missing items added to list",
	smartParsePlaceholder: "e.g. milk, 2 lemons, paper towels",
	smartParseAdded: "Added {count} item(s) to list",
	smartParseError: "Could not parse items right now.",
} satisfies MessageTree;

export type Shopping = typeof shopping;
