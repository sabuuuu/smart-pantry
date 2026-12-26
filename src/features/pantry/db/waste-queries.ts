import { and, desc, eq, gte, sql } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { products } from "~/db/schema/products.ts";
import { consumptionLog } from "~/db/schema/shopping.ts";
import type { Ctx } from "~/features/household";

export type ConsumptionEventType = "bought" | "opened" | "finished" | "wasted";

export function insertConsumptionEvent(
	ctx: Ctx,
	input: {
		productId: string;
		event: ConsumptionEventType;
		quantity?: string | null;
		unit?: string | null;
	},
	exec: Executor = getDb(),
) {
	return exec
		.insert(consumptionLog)
		.values({
			householdId: ctx.householdId,
			productId: input.productId,
			event: input.event,
			userId: ctx.userId ?? null,
			quantity: input.quantity ?? null,
			unit: input.unit ?? null,
		})
		.returning({ id: consumptionLog.id });
}

export async function deleteConsumptionEventById(
	ctx: Ctx,
	eventId: string,
	exec: Executor = getDb(),
): Promise<boolean> {
	const deleted = await exec
		.delete(consumptionLog)
		.where(
			and(
				eq(consumptionLog.id, eventId),
				eq(consumptionLog.householdId, ctx.householdId),
			),
		)
		.returning({ id: consumptionLog.id });

	return deleted.length > 0;
}

export async function findConsumptionCountsByEvent(
	ctx: Ctx,
	since: Date,
	exec: Executor = getDb(),
): Promise<Array<{ event: ConsumptionEventType; count: number }>> {
	const rows = await exec
		.select({
			event: consumptionLog.event,
			count: sql<number>`count(*)::int`,
		})
		.from(consumptionLog)
		.where(
			and(
				eq(consumptionLog.householdId, ctx.householdId),
				gte(consumptionLog.occurredAt, since),
			),
		)
		.groupBy(consumptionLog.event);

	return rows;
}

export async function findTopWastedProducts(
	ctx: Ctx,
	since: Date,
	limit = 5,
	exec: Executor = getDb(),
): Promise<
	Array<{
		productId: string;
		productName: string;
		category: string | null;
		count: number;
	}>
> {
	return exec
		.select({
			productId: products.id,
			productName: products.name,
			category: products.category,
			count: sql<number>`count(*)::int`,
		})
		.from(consumptionLog)
		.innerJoin(products, eq(consumptionLog.productId, products.id))
		.where(
			and(
				eq(consumptionLog.householdId, ctx.householdId),
				eq(consumptionLog.event, "wasted"),
				gte(consumptionLog.occurredAt, since),
			),
		)
		.groupBy(products.id, products.name, products.category)
		.orderBy(sql`count(*) desc`, products.name)
		.limit(limit);
}

export async function findWastedByCategory(
	ctx: Ctx,
	since: Date,
	limit = 5,
	exec: Executor = getDb(),
): Promise<Array<{ category: string | null; count: number }>> {
	return exec
		.select({
			category: products.category,
			count: sql<number>`count(*)::int`,
		})
		.from(consumptionLog)
		.innerJoin(products, eq(consumptionLog.productId, products.id))
		.where(
			and(
				eq(consumptionLog.householdId, ctx.householdId),
				eq(consumptionLog.event, "wasted"),
				gte(consumptionLog.occurredAt, since),
			),
		)
		.groupBy(products.category)
		.orderBy(sql`count(*) desc`, products.category)
		.limit(limit);
}

export async function findRecentWastedEvents(
	ctx: Ctx,
	since: Date,
	limit = 10,
	exec: Executor = getDb(),
): Promise<
	Array<{
		id: string;
		productId: string;
		productName: string;
		occurredAt: Date;
	}>
> {
	return exec
		.select({
			id: consumptionLog.id,
			productId: products.id,
			productName: products.name,
			occurredAt: consumptionLog.occurredAt,
		})
		.from(consumptionLog)
		.innerJoin(products, eq(consumptionLog.productId, products.id))
		.where(
			and(
				eq(consumptionLog.householdId, ctx.householdId),
				eq(consumptionLog.event, "wasted"),
				gte(consumptionLog.occurredAt, since),
			),
		)
		.orderBy(desc(consumptionLog.occurredAt))
		.limit(limit);
}
