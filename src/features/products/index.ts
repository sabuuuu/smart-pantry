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
} from "./queries/use-product-search";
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
export {
	createCustomProductFn,
	getStaplesFn,
	searchProductsFn,
} from "./server/product-fns";
export type {
	BarcodeLookupResult,
	Product,
	ProductAlias,
	ProductKind,
	ProductSearchResult,
	StorageLocation,
} from "./types";
