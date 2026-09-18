/**
 * The pantry feature's server-side public surface.
 */

export {
	deletePantryItem,
	findPantryItemById,
	findPantryItemsWithProduct,
	updatePantryItemOpened,
	updatePantryItemStatus,
	upsertPantryItem,
} from "./db/pantry-queries";
export { findInShopProducts } from "./db/shop-queries";
export {
	type ComputeExpiryInput,
	computeExpiresAt,
	getDaysUntilExpiry,
	isExpired,
	isExpiringSoon,
	type ShelfLifeConfig,
} from "./services/expiry-service";
export {
	addPantryItem,
	listPantry,
	openItem,
	removePantryItem,
	setItemStatus,
} from "./services/pantry-service";
export { searchInShop } from "./services/shop-service";
