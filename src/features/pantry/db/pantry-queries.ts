import { and, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { collectionProducts, collections } from "~/db/schema/collections.ts";
import {
	type PantryItem,
	pantryItems,
	type StockStatus,
} from "~/db/schema/pantry.ts";
import {
	type Product,
	products,
	type StorageLocation,
} from "~/db/schema/products.ts";
import { consumptionLog } from "~/db/schema/shopping.ts";
import type { Ctx } from "~/features/household";

export type PantryItemRow = {
	item: PantryItem;
	product: Product;
};

/**
 * Finds household pantry items joined with their product definition.
 * If collectionId is supplied, filters through collection_products.
 */
export async function findPantryItemsWithProduct(
	ctx: Ctx,
	options: { collectionId?: string; executor?: Executor } = {},
): Promise<PantryItemRow[]> {
	const db = options.executor ?? getDb();

	if (options.collectionId) {
		const rows = await db
			.select({
				item: pantryItems,
				product: products,
			})
			.from(pantryItems)
			.innerJoin(products, eq(pantryItems.productId, products.id))
			.innerJoin(
				collectionProducts,
				and(
					eq(collectionProducts.productId, products.id),
					eq(collectionProducts.collectionId, options.collectionId),
				),
			)
			.where(eq(pantryItems.householdId, ctx.householdId))
			.orderBy(products.name);

		return rows;
	}

	const rows = await db
		.select({
			item: pantryItems,
			product: products,
		})
		.from(pantryItems)
		.innerJoin(products, eq(pantryItems.productId, products.id))
		.where(eq(pantryItems.householdId, ctx.householdId))
		.orderBy(products.name);

	return rows;
}

/**
 * Collection membership for every product in the household, in one query.
 *
 * Each row shows the collections its product belongs to, so asking per product
 * would cost one round trip per line of the pantry.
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

export async function findPantryItemById(
	ctx: Ctx,
	itemId: string,
	exec: Executor = getDb(),
): Promise<PantryItemRow | null> {
	const [row] = await exec
		.select({
			item: pantryItems,
			product: products,
		})
		.from(pantryItems)
		.innerJoin(products, eq(pantryItems.productId, products.id))
		.where(
			and(
				eq(pantryItems.id, itemId),
				eq(pantryItems.householdId, ctx.householdId),
			),
		)
		.limit(1);

	return row ?? null;
}

export async function updatePantryItemStatus(
	ctx: Ctx,
	itemId: string,
	status: StockStatus,
	exec: Executor = getDb(),
): Promise<PantryItem | null> {
	const [updated] = await exec
		.update(pantryItems)
		.set({
			status,
			updatedAt: new Date(),
		})
		.where(
			and(
				eq(pantryItems.id, itemId),
				eq(pantryItems.householdId, ctx.householdId),
			),
		)
		.returning();

	return updated ?? null;
}

/**
 * Writes the three fields that move together when an item is opened or
 * un-opened. They are always set as one patch: an `openedAt` without the
 * matching `sealedExpiresAt` is a row that can no longer be reverted.
 */
export async function updatePantryItemOpenState(
	ctx: Ctx,
	itemId: string,
	patch: {
		openedAt: string | null;
		expiresAt: string | null;
		sealedExpiresAt: string | null;
	},
	exec: Executor = getDb(),
): Promise<PantryItem | null> {
	const [updated] = await exec
		.update(pantryItems)
		.set({
			...patch,
			updatedAt: new Date(),
		})
		.where(
			and(
				eq(pantryItems.id, itemId),
				eq(pantryItems.householdId, ctx.householdId),
			),
		)
		.returning();

	return updated ?? null;
}

export async function upsertPantryItem(
	ctx: Ctx,
	input: {
		productId: string;
		location: StorageLocation;
		status?: StockStatus;
		quantity?: string | null;
		unit?: string | null;
		expiresAt?: string | null;
		barcode?: string | null;
		note?: string | null;
	},
	exec: Executor = getDb(),
): Promise<PantryItem> {
	const [item] = await exec
		.insert(pantryItems)
		.values({
			householdId: ctx.householdId,
			productId: input.productId,
			location: input.location,
			status: input.status ?? "in_stock",
			quantity: input.quantity ?? null,
			unit: input.unit ?? null,
			expiresAt: input.expiresAt ?? null,
			barcode: input.barcode ?? null,
			note: input.note ?? null,
		})
		.onConflictDoUpdate({
			target: [
				pantryItems.householdId,
				pantryItems.productId,
				pantryItems.location,
			],
			set: {
				status: input.status ?? "in_stock",
				quantity: input.quantity ?? pantryItems.quantity,
				unit: input.unit ?? pantryItems.unit,
				expiresAt: input.expiresAt ?? pantryItems.expiresAt,
				barcode: input.barcode ?? pantryItems.barcode,
				openedAt: null,
				updatedAt: new Date(),
			},
		})
		.returning();

	// Log consumption event 'bought'
	await exec.insert(consumptionLog).values({
		householdId: ctx.householdId,
		productId: input.productId,
		event: "bought",
		userId: ctx.userId ?? null,
		quantity: input.quantity ?? null,
		unit: input.unit ?? null,
	});

	if (!item) {
		throw new Error("Failed to upsert pantry item");
	}

	return item;
}

export async function deletePantryItem(
	ctx: Ctx,
	itemId: string,
	exec: Executor = getDb(),
): Promise<boolean> {
	const deleted = await exec
		.delete(pantryItems)
		.where(
			and(
				eq(pantryItems.id, itemId),
				eq(pantryItems.householdId, ctx.householdId),
			),
		)
		.returning({ id: pantryItems.id });

	return deleted.length > 0;
}

/**
 * Where a product should land in the pantry.
 *
 * `pantry_items` is unique on (household, product, location), so writing a
 * hardcoded location creates a *second* row for a product already stocked
 * somewhere else — the list then shows it twice with conflicting statuses.
 * Prefer the row that already exists, then the product's default, then pantry.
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
