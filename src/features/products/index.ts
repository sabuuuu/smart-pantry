/**
 * The products feature's client-safe public surface: server functions
 * (whose handlers the bundler strips) and types.
 */

export {
	useAddFromBarcode,
	useLookupBarcode,
} from "./queries/use-barcode";
export {
	productKeys,
	useCreateCustomProduct,
	useProductSearch,
	useStaples,
	useSuggestProductDefaults,
} from "./queries/use-product-search";
export {
	productShareKeys,
	useProductShares,
	useToggleProductShare,
} from "./queries/use-product-shares";
export {
	type AddFromBarcodeInput,
	addFromBarcodeSchema,
	type CreateCustomProductInput,
	createCustomProductSchema,
	type ListStaplesOrRecentInput,
	type LookupBarcodeInput,
	listStaplesOrRecentSchema,
	lookupBarcodeSchema,
	type SearchProductsInput,
	searchProductsSchema,
} from "./schema";
export {
	addFromBarcodeFn,
	lookupBarcodeFn,
} from "./server/barcode-fns";
export { suggestProductDefaultsFn } from "./server/product-defaults-fns";
export {
	createCustomProductFn,
	getStaplesFn,
	searchProductsFn,
} from "./server/product-fns";
export {
	getProductSharesFn,
	shareProductFn,
	unshareProductFn,
} from "./server/product-share-fns";
export type {
	BarcodeLookupResult,
	Product,
	ProductAlias,
	ProductKind,
	ProductSearchResult,
	StorageLocation,
} from "./types";
export {
	ShareProductDialog,
	type ShareProductDialogProps,
} from "./ui/share-product-dialog";
