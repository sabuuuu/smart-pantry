/**
 * The pantry feature's server-side public surface.
 */

export { findExpiringPantryItems } from "./db/expiry-queries";
export { findTargetLocationForProduct } from "./db/pantry-lookups";
export {
	deletePantryItem,
	findPantryItemById,
	findPantryItemsWithProduct,
	updatePantryItemOpenState,
	updatePantryItemQuantity,
	updatePantryItemStatus,
	upsertPantryItem,
} from "./db/pantry-queries";
export { findInShopProducts } from "./db/shop-queries";
export {
	type ComputeExpiryInput,
	computeExpiresAt,
	computeOpenedExpiresAt,
	type ExpiryCategory,
	getDaysUntilExpiry,
	getExpiryCategory,
	isExpired,
	isExpiringSoon,
	type ShelfLifeConfig,
} from "./services/expiry-service";
export {
	addPantryItem,
	closeItem,
	listExpiringPantry,
	listPantry,
	openItem,
	removePantryItem,
	setItemStatus,
} from "./services/pantry-service";
export { searchInShop } from "./services/shop-service";
