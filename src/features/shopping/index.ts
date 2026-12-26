/**
 * The shopping feature's client-safe public surface (per D16).
 */

export {
	shoppingKeys,
	useAddCustomShoppingItem,
	useAddMissingForRecipes,
	useAddMissingToShopping,
	useClearCheckedShoppingItems,
	useShoppingItems,
	useToggleShoppingItem,
} from "./queries/use-shopping";
export type {
	AddCustomShoppingItemInput,
	AddMissingForRecipesInput,
	AddMissingToShoppingInput,
	ClearCheckedShoppingItemsInput,
	ListShoppingItemsInput,
	ToggleShoppingItemInput,
} from "./schema";
export {
	addCustomShoppingItemSchema,
	addMissingForRecipesSchema,
	addMissingToShoppingSchema,
	clearCheckedShoppingItemsSchema,
	listShoppingItemsSchema,
	toggleShoppingItemSchema,
} from "./schema";
export {
	addCustomShoppingItemFn,
	addMissingForRecipesFn,
	addMissingToShoppingFn,
	clearCheckedShoppingItemsFn,
	getShoppingItemsFn,
	toggleShoppingItemFn,
} from "./server/shopping-fns";

export type {
	ShoppingItemWithProduct,
	ShoppingReason,
} from "./types";

export { ShoppingListView } from "./ui/shopping-list-view";
