import { and, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { collectionProducts, collections } from "~/db/schema/collections.ts";
import { pantryItems } from "~/db/schema/pantry.ts";
import { products, type StorageLocation } from "~/db/schema/products.ts";
import type { Ctx } from "~/features/household";

/**
 * Collection membership for every product in the household, in one query.
 */
export async function findCollectionNamesByProduct(
	ctx: Ctx,
	exec: Executor = getDb(),
): Promise<Map<string, string[]>> {
	const rows = await exec
		.select({
			productId: collectionProducts.productId,
			name: collections.name,
		})
		.from(collectionProducts)
		.innerJoin(collections, eq(collections.id, collectionProducts.collectionId))
		.where(eq(collections.householdId, ctx.householdId))
		.orderBy(collections.position);

	const byProduct = new Map<string, string[]>();
	for (const row of rows) {
		const names = byProduct.get(row.productId);
		if (names) {
			names.push(row.name);
		} else {
			byProduct.set(row.productId, [row.name]);
		}
	}

	return byProduct;
}

/**
 * Where a product should land in the pantry. Prefer the row that already
 * exists (unique on household + product + location), then the product default.
 */
export async function findTargetLocationForProduct(
	ctx: Ctx,
	productId: string,
	exec: Executor = getDb(),
): Promise<StorageLocation> {
	const [existing] = await exec
		.select({ location: pantryItems.location })
		.from(pantryItems)
		.where(
			and(
				eq(pantryItems.householdId, ctx.householdId),
				eq(pantryItems.productId, productId),
			),
		)
		.limit(1);
	if (existing) return existing.location;

	const [product] = await exec
		.select({ defaultLocation: products.defaultLocation })
		.from(products)
		.where(eq(products.id, productId))
		.limit(1);

	return product?.defaultLocation ?? "pantry";
}
