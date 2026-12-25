/**
 * The pantry feature's client-safe public surface.
 */

export {
	expiringPantryKeys,
	useExpiringPantry,
} from "./queries/use-expiring-pantry";
export {
	pantryKeys,
	useAddPantryItem,
	useClosePantryItem,
	useInShopSearch,
	useOpenPantryItem,
	usePantry,
	useRemovePantryItem,
	useSetPantryItemStatus,
	useUpdatePantryItemQuantity,
} from "./queries/use-pantry";
export {
	useMarkPantryItemWasted,
	useWasteStats,
	wasteStatsKeys,
} from "./queries/use-waste-stats";
export {
	type AddPantryItemInput,
	addPantryItemSchema,
	type GetExpiringPantryInput,
	type GetWasteStatsInput,
	getExpiringPantrySchema,
	getWasteStatsSchema,
	type ListPantryInput,
	listPantrySchema,
	type MarkPantryItemWastedInput,
	markPantryItemWastedSchema,
	type OpenPantryItemInput,
	openPantryItemSchema,
	type RemovePantryItemInput,
	removePantryItemSchema,
	type SearchInShopInput,
	type SetPantryItemStatusInput,
	searchInShopSchema,
	setPantryItemStatusSchema,
	type UpdatePantryItemQuantityInput,
	updatePantryItemQuantitySchema,
} from "./schema";
export {
	addPantryItemFn,
	closePantryItemFn,
	getExpiringPantryFn,
	getPantryFn,
	openPantryItemFn,
	removePantryItemFn,
	searchInShopFn,
	setPantryItemStatusFn,
	updatePantryItemQuantityFn,
} from "./server/pantry-fns";
export {
	getWasteStatsFn,
	markPantryItemWastedFn,
} from "./server/waste-fns";
export {
	type ComputeExpiryInput,
	type ExpiryCategory,
	getDaysUntilExpiry,
	getExpiryCategory,
	isExpired,
	isExpiringSoon,
	type ShelfLifeConfig,
} from "./services/expiry-service";
export type { WasteStats } from "./services/waste-service";
export type {
	InShopItem,
	PantryItem,
	PantryItemDetail,
	StockStatus,
	StorageLocation,
} from "./types";
export {
	ConsumeSoonView,
	type ConsumeSoonViewProps,
} from "./ui/consume-soon-view";
export { ExpiryBadge, type ExpiryBadgeProps } from "./ui/expiry-badge";
export { InShopSearch, type InShopSearchProps } from "./ui/in-shop-search";
export { PantryList } from "./ui/pantry-list";
export { ProductRow } from "./ui/product-row";
export { QuickAddSheet, type QuickAddSheetProps } from "./ui/quick-add-sheet";
export { ScannerSheet, type ScannerSheetProps } from "./ui/scanner-sheet";
export {
	WasteStatsPanel,
	type WasteStatsPanelProps,
} from "./ui/waste-stats-panel";
