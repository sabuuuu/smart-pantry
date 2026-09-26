import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { findPantryItemByBarcode } from "~/features/pantry/db/barcode-queries";
import { upsertPantryItem } from "~/features/pantry/db/pantry-queries";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { insertProductAlias } from "../db/product-queries";
import { addFromBarcodeSchema, lookupBarcodeSchema } from "../schema";
import { fetchOpenFoodFactsProduct } from "../services/openfoodfacts-service";
import {
	createCustomProduct,
	searchProducts,
} from "../services/product-service";
import type { BarcodeLookupResult, ProductSearchResult } from "../types";

export const lookupBarcodeFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => lookupBarcodeSchema.parse(data))
	.handler(async ({ data }): Promise<BarcodeLookupResult> => {
		const ctx = await requireHousehold(data.householdId);

		// 1. Check if household already has this barcode in pantry
		const existingItem = await findPantryItemByBarcode(ctx, data.barcode);
		if (existingItem) {
			return {
				status: "pantry_item",
				barcode: data.barcode,
				item: {
					id: existingItem.item.id,
					location: existingItem.item.location,
					status: existingItem.item.status,
					productId: existingItem.product.id,
					productName: existingItem.product.name,
					productBrand: existingItem.product.brand,
					productKind: existingItem.product.kind,
					productCategory: existingItem.product.category,
					imageUrl: existingItem.product.imageUrl,
				},
			};
		}

		// 2. Check catalog by alias match
		const catalogMatches = await searchProducts(ctx, data.barcode, {
			limit: 1,
		});
		const firstMatch = catalogMatches[0];
		if (firstMatch && firstMatch.matchedAlias === data.barcode) {
			return {
				status: "catalog_product",
				barcode: data.barcode,
				product: firstMatch,
			};
		}

		// 3. Fallback to OpenFoodFacts public catalog
		const offProduct = await fetchOpenFoodFactsProduct(data.barcode);
		if (offProduct) {
			return {
				status: "open_food_facts",
				barcode: data.barcode,
				product: {
					name: offProduct.name,
					brand: offProduct.brand,
					category: offProduct.category,
					imageUrl: offProduct.imageUrl,
					kind: offProduct.kind,
				},
			};
		}

		return {
			status: "not_found",
			barcode: data.barcode,
		};
	});

export const addFromBarcodeFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => addFromBarcodeSchema.parse(data))
	.handler(async ({ data }): Promise<ProductSearchResult> => {
		const ctx = await requireHousehold(data.householdId);

		// 1. Create custom product in household
		const product = await createCustomProduct(ctx, {
			name: data.name,
			brand: data.brand,
			kind: data.kind,
			category: data.category,
			defaultLocation: data.defaultLocation,
		});

		// 2. Learn alias for this barcode in household
		try {
			await insertProductAlias(ctx, product.id, data.barcode, "en");
		} catch {
			// Duplicate alias is safely ignored
		}

		// 3. Add item to pantry as in_stock
		await upsertPantryItem(ctx, {
			productId: product.id,
			location: data.defaultLocation ?? "pantry",
			status: "in_stock",
			barcode: data.barcode,
		});

		return {
			id: product.id,
			name: product.name,
			brand: product.brand,
			kind: product.kind,
			category: product.category,
			isStaple: product.isStaple,
			defaultLocation: product.defaultLocation,
			defaultUnit: product.defaultUnit,
			shelfLifePantry: product.shelfLifePantry,
			shelfLifeFridge: product.shelfLifeFridge,
			shelfLifeFreezer: product.shelfLifeFreezer,
			shelfLifeOpened: product.shelfLifeOpened,
			matchedAlias: data.barcode,
			score: 1.0,
			isHouseholdCustom: true,
		};
	});
