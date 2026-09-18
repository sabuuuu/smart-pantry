import type { Product } from "~/db/schema/products.ts";
import type { Ctx } from "~/features/household";
import {
	findProductById,
	findProductsByQuery,
	findStaplesOrRecentProducts,
	insertCustomProduct,
	type SearchProductsOptions,
} from "../db/product-queries";
import type { CreateCustomProductInput } from "../schema";
import type { ProductSearchResult } from "../types";

/**
 * Business service for product search across global catalog and household custom products.
 */
export async function searchProducts(
	ctx: Ctx,
	query: string,
	options: SearchProductsOptions = {},
): Promise<ProductSearchResult[]> {
	const trimmed = query.trim();
	if (!trimmed) {
		return findStaplesOrRecentProducts(ctx, options);
	}

	return findProductsByQuery(ctx, trimmed, options);
}

/**
 * Returns staple and common products for quick 1-tap logging.
 */
export async function getStaplesOrRecent(
	ctx: Ctx,
	options: SearchProductsOptions = {},
): Promise<ProductSearchResult[]> {
	return findStaplesOrRecentProducts(ctx, options);
}

export async function findProduct(
	ctx: Ctx,
	productId: string,
): Promise<Product | null> {
	return findProductById(ctx, productId);
}

/**
 * Creates a custom product scoped to the current household.
 */
export async function createCustomProduct(
	ctx: Ctx,
	input: Omit<CreateCustomProductInput, "householdId">,
): Promise<Product> {
	return insertCustomProduct(ctx, {
		name: input.name,
		brand: input.brand ?? null,
		kind: input.kind ?? "food",
		category: input.category ?? null,
		defaultLocation: input.defaultLocation ?? "pantry",
		defaultUnit: input.defaultUnit ?? null,
		isStaple: input.isStaple ?? false,
		shelfLifePantry: input.shelfLifePantry ?? null,
		shelfLifeFridge: input.shelfLifeFridge ?? null,
		shelfLifeFreezer: input.shelfLifeFreezer ?? null,
		shelfLifeOpened: input.shelfLifeOpened ?? null,
	});
}
