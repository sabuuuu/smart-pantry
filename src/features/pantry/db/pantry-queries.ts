import { and, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { collectionProducts } from "~/db/schema/collections.ts";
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

export async function updatePantryItemQuantity(
	ctx: Ctx,
	itemId: string,
	quantity: string | null,
	unit: string | null,
	exec: Executor = getDb(),
): Promise<PantryItem | null> {
	const normalizedQty = quantity ? quantity.replace(",", ".") : null;
	const [updated] = await exec
		.update(pantryItems)
		.set({
			quantity: normalizedQty,
			unit: unit?.trim() || null,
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
