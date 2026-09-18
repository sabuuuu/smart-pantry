import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	createCustomProductSchema,
	listStaplesOrRecentSchema,
	searchProductsSchema,
} from "../schema";
import {
	createCustomProduct,
	getStaplesOrRecent,
	searchProducts,
} from "../services/product-service";
import type { ProductSearchResult } from "../types";

export const searchProductsFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => searchProductsSchema.parse(data))
	.handler(async ({ data }): Promise<ProductSearchResult[]> => {
		const ctx = await requireHousehold(data.householdId);
		return searchProducts(ctx, data.query, {
			kind: data.kind,
			limit: data.limit,
		});
	});

export const getStaplesFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => listStaplesOrRecentSchema.parse(data))
	.handler(async ({ data }): Promise<ProductSearchResult[]> => {
		const ctx = await requireHousehold(data.householdId);
		return getStaplesOrRecent(ctx, {
			kind: data.kind,
			limit: data.limit,
		});
	});

export const createCustomProductFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => createCustomProductSchema.parse(data))
	.handler(async ({ data }): Promise<ProductSearchResult> => {
		const ctx = await requireHousehold(data.householdId);
		const created = await createCustomProduct(ctx, {
			name: data.name,
			brand: data.brand,
			kind: data.kind,
			category: data.category,
			defaultLocation: data.defaultLocation,
			defaultUnit: data.defaultUnit,
			isStaple: data.isStaple,
			shelfLifePantry: data.shelfLifePantry,
			shelfLifeFridge: data.shelfLifeFridge,
			shelfLifeFreezer: data.shelfLifeFreezer,
			shelfLifeOpened: data.shelfLifeOpened,
		});

		return {
			id: created.id,
			name: created.name,
			brand: created.brand,
			kind: created.kind,
			category: created.category,
			isStaple: created.isStaple,
			defaultLocation: created.defaultLocation,
			defaultUnit: created.defaultUnit,
			shelfLifePantry: created.shelfLifePantry,
			shelfLifeFridge: created.shelfLifeFridge,
			shelfLifeFreezer: created.shelfLifeFreezer,
			shelfLifeOpened: created.shelfLifeOpened,
			matchedAlias: null,
			isHouseholdCustom: true,
			score: 1.0,
		};
	});
