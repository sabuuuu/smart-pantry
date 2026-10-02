import { and, asc, eq, isNotNull, lte, ne } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { type PantryItem, pantryItems } from "~/db/schema/pantry.ts";
import { type Product, products } from "~/db/schema/products.ts";
import type { Ctx } from "~/features/household";
import {
	addDays,
	formatIsoDate,
	parseIsoDate,
} from "../services/expiry-service";

export type ExpiringPantryItemRow = {
	item: PantryItem;
	product: Product;
};

/**
 * Finds pantry items with their products that are expired or expiring within maxDays.
 * Excludes items with status 'out'.
 *
 * Uses the partial index:
 * index("pantry_items_expiry_idx").on(household_id, expires_at).where(sql`status <> 'out'`)
 */
export async function findExpiringPantryItems(
	ctx: Ctx,
	options: { maxDays?: number; executor?: Executor } = {},
): Promise<ExpiringPantryItemRow[]> {
	const db = options.executor ?? getDb();
	const maxDays = options.maxDays ?? 7;
	const cutoff = formatIsoDate(addDays(parseIsoDate(new Date()), maxDays));

	const rows = await db
		.select({
			item: pantryItems,
			product: products,
		})
		.from(pantryItems)
		.innerJoin(products, eq(pantryItems.productId, products.id))
		.where(
			and(
				eq(pantryItems.householdId, ctx.householdId),
				ne(pantryItems.status, "out"),
				isNotNull(pantryItems.expiresAt),
				lte(pantryItems.expiresAt, cutoff),
			),
		)
		.orderBy(asc(pantryItems.expiresAt), products.name);

	return rows;
}
