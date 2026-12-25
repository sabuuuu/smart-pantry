import { and, eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { productShares, products } from "~/db/schema/products.ts";
import type { Ctx } from "~/features/household";
import { ForbiddenError, NotFoundError } from "~/shared/lib/errors";

async function assertOwnedCustomProduct(
	ctx: Ctx,
	productId: string,
	exec: Executor,
) {
	const [product] = await exec
		.select({ id: products.id, householdId: products.householdId })
		.from(products)
		.where(eq(products.id, productId))
		.limit(1);

	if (!product) {
		throw new NotFoundError(`Product ${productId} not found`);
	}
	if (!product.householdId || product.householdId !== ctx.householdId) {
		throw new ForbiddenError(
			"Only custom products owned by this household can be shared",
		);
	}
}

export async function findSharedHouseholdIds(
	ctx: Ctx,
	productId: string,
	exec: Executor = getDb(),
): Promise<string[]> {
	await assertOwnedCustomProduct(ctx, productId, exec);
	const rows = await exec
		.select({ householdId: productShares.householdId })
		.from(productShares)
		.where(eq(productShares.productId, productId));
	return rows.map((r) => r.householdId);
}

export async function insertProductShare(
	ctx: Ctx,
	productId: string,
	targetHouseholdId: string,
	exec: Executor = getDb(),
): Promise<void> {
	await assertOwnedCustomProduct(ctx, productId, exec);
	await exec
		.insert(productShares)
		.values({
			productId,
			householdId: targetHouseholdId,
			sharedBy: ctx.userId,
		})
		.onConflictDoNothing();
}

export async function deleteProductShare(
	ctx: Ctx,
	productId: string,
	targetHouseholdId: string,
	exec: Executor = getDb(),
): Promise<void> {
	await assertOwnedCustomProduct(ctx, productId, exec);
	await exec
		.delete(productShares)
		.where(
			and(
				eq(productShares.productId, productId),
				eq(productShares.householdId, targetHouseholdId),
			),
		);
}
