/**
 * The shopping feature's client-safe public surface (per D16).
 */

export {
	shoppingKeys,
	useAddCustomShoppingItem,
	useAddMissingToShopping,
	useClearCheckedShoppingItems,
	useShoppingItems,
	useToggleShoppingItem,
} from "./queries/use-shopping";
export type {
	AddCustomShoppingItemInput,
	AddMissingToShoppingInput,
	ClearCheckedShoppingItemsInput,
	ListShoppingItemsInput,
	ToggleShoppingItemInput,
} from "./schema";
export {
	addCustomShoppingItemSchema,
	addMissingToShoppingSchema,
	clearCheckedShoppingItemsSchema,
	listShoppingItemsSchema,
	toggleShoppingItemSchema,
} from "./schema";
export {
	addCustomShoppingItemFn,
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
