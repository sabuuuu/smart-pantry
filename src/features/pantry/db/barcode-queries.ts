import { and, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { pantryItems } from "~/db/schema/pantry.ts";
import { products } from "~/db/schema/products.ts";
import type { Ctx } from "~/features/household";
import type { PantryItemRow } from "./pantry-queries";

/**
 * Finds a household pantry item matching a specific barcode, joined with its product.
 */
export async function findPantryItemByBarcode(
	ctx: Ctx,
	barcode: string,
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
				eq(pantryItems.householdId, ctx.householdId),
				eq(pantryItems.barcode, barcode),
			),
		)
		.limit(1);

	return row ?? null;
}
