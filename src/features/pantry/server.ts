/**
 * The pantry feature's server-side public surface.
 */

export {
	deletePantryItem,
	findPantryItemById,
	findPantryItemsWithProduct,
	findTargetLocationForProduct,
	updatePantryItemOpenState,
	updatePantryItemStatus,
	upsertPantryItem,
} from "./db/pantry-queries";
export { findInShopProducts } from "./db/shop-queries";
export {
	type ComputeExpiryInput,
	computeExpiresAt,
	computeOpenedExpiresAt,
	getDaysUntilExpiry,
	isExpired,
	isExpiringSoon,
	type ShelfLifeConfig,
} from "./services/expiry-service";
export {
	addPantryItem,
	closeItem,
	listPantry,
	openItem,
	removePantryItem,
	setItemStatus,
} from "./services/pantry-service";
export { searchInShop } from "./services/shop-service";
