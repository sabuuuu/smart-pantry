/**
 * The pantry feature's client-safe public surface.
 */

export {
	pantryKeys,
	useAddPantryItem,
	useInShopSearch,
	useOpenPantryItem,
	usePantry,
	useRemovePantryItem,
	useSetPantryItemStatus,
} from "./queries/use-pantry";
export {
	type AddPantryItemInput,
	addPantryItemSchema,
	type ListPantryInput,
	listPantrySchema,
	type OpenPantryItemInput,
	openPantryItemSchema,
	type RemovePantryItemInput,
	removePantryItemSchema,
	type SearchInShopInput,
	type SetPantryItemStatusInput,
	searchInShopSchema,
	setPantryItemStatusSchema,
} from "./schema";
export {
	addPantryItemFn,
	getPantryFn,
	openPantryItemFn,
	removePantryItemFn,
	searchInShopFn,
	setPantryItemStatusFn,
} from "./server/pantry-fns";
export {
	type ComputeExpiryInput,
	getDaysUntilExpiry,
	isExpired,
	isExpiringSoon,
	type ShelfLifeConfig,
} from "./services/expiry-service";
export type {
	InShopItem,
	PantryItem,
	PantryItemDetail,
	StockStatus,
	StorageLocation,
} from "./types";
export { InShopSearch, type InShopSearchProps } from "./ui/in-shop-search";
export { PantryList } from "./ui/pantry-list";
export { ProductRow } from "./ui/product-row";
export { QuickAddSheet, type QuickAddSheetProps } from "./ui/quick-add-sheet";
