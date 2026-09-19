/**
 * The shopping feature's server-side public surface (per D16).
 */

export {
	deleteCheckedShoppingItems,
	findShoppingItemById,
	findShoppingItemsByHousehold,
	insertCustomShoppingItem,
	insertMissingItemsForRecipe,
	updateShoppingItemChecked,
} from "./db/shopping-queries";

export {
	addCustomItem,
	addMissingToShopping,
	clearChecked,
	getShoppingItems,
	toggleShoppingItem,
} from "./services/shopping-service";
