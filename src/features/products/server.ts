/**
 * The products feature's server-side public surface.
 *
 * Kept separate from `index.ts` so plain functions don't pull server-only
 * modules into the browser bundle (D16).
 */

export {
	findProductById,
	findProductsByQuery,
	findStaplesOrRecentProducts,
	insertCustomProduct,
	insertProductAlias,
} from "./db/product-queries";
export {
	fetchOpenFoodFactsProduct,
	parseOpenFoodFactsProduct,
} from "./services/openfoodfacts-service";
export {
	createCustomProduct,
	findProduct,
	getStaplesOrRecent,
	searchProducts,
} from "./services/product-service";
