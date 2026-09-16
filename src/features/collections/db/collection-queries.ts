import { eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { collections } from "~/db/schema";
import type { Ctx } from "~/features/household/server";

export function insertCollections(
	ctx: Ctx,
	names: readonly string[],
	exec: Executor = getDb(),
) {
	return exec
		.insert(collections)
		.values(
			names.map((name, position) => ({
				householdId: ctx.householdId,
				name,
				position,
			})),
		)
		.returning();
}

export function findCollections(ctx: Ctx, exec: Executor = getDb()) {
	return exec
		.select()
		.from(collections)
		.where(eq(collections.householdId, ctx.householdId))
		.orderBy(collections.position);
}
