import { eq } from "drizzle-orm";
import { type Executor, getDb } from "~/db/client";
import { households } from "~/db/schema";
import type { Ctx } from "../types";

export function findHouseholdById(ctx: Ctx, exec: Executor = getDb()) {
	return exec.query.households.findFirst({
		where: eq(households.id, ctx.householdId),
	});
}

export function insertHousehold(
	values: { name: string; createdBy: string },
	exec: Executor = getDb(),
) {
	return exec.insert(households).values(values).returning();
}

export function findAllHouseholds(exec: Executor = getDb()) {
	return exec.query.households.findMany({
		orderBy: households.createdAt,
	});
}
