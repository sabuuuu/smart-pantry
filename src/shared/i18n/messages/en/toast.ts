import type { MessageTree } from "../../types";

/** Short, past-tense, and specific. A toast is read in a glance or not at all. */
export const toast = {
	signedIn: "Welcome back",
	accountCreated: "Account created",
	signedOut: "Signed out",

	householdCreated: "Household created",
	inviteCreated: "Invite code ready to share",
	inviteAccepted: "You've joined the household",

	productCreated: "Product added to your catalog",
	pantryItemAdded: "Added to the pantry",
	pantryItemRemoved: "Removed from the pantry",
	pantryItemOpened: "Marked as opened",

	recipeCreated: "Recipe saved",
	recipeDeleted: "Recipe deleted",
	recipeFavourited: "Added to favourites",
	recipeUnfavourited: "Removed from favourites",
	ingredientMapped: "Ingredient matched",
	ingredientUnmapped: "Match removed",

	shoppingAdded: "Added to the shopping list",
	missingAdded: "Missing items added to the shopping list",
	shoppingCleared: "Checked items cleared",

	collectionCreated: "Collection created",
	collectionDeleted: "Collection deleted",
	productRemovedFromCollection: "Removed from the collection",
	markedInStock: "Marked in stock",
	markedLow: "Marked running low",
	markedOut: "Marked out of stock",
	pantryItemClosed: "Marked as not opened",
} satisfies MessageTree;

export type Toast = typeof toast;
