/**
 * The products feature's client-safe public surface: server functions
 * (whose handlers the bundler strips) and types.
 */

export {
	productKeys,
	useCreateCustomProduct,
	useProductSearch,
	useStaples,
} from "./queries/use-product-search";
export {
	type CreateCustomProductInput,
	createCustomProductSchema,
	type ListStaplesOrRecentInput,
	listStaplesOrRecentSchema,
	type SearchProductsInput,
	searchProductsSchema,
} from "./schema";
export {
	createCustomProductFn,
	getStaplesFn,
	searchProductsFn,
} from "./server/product-fns";
export type {
	Product,
	ProductAlias,
	ProductKind,
	ProductSearchResult,
	StorageLocation,
} from "./types";
