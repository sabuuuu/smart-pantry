import { and, asc, eq, gte, lte } from "drizzle-orm";
import { getDb } from "~/db/client";
import { mealPlans, recipes } from "~/db/schema/recipes";
import type { Ctx } from "~/features/household";

export type MealPlanRow = {
	id: string;
	plannedDate: string;
	recipeId: string;
	recipeTitle: string;
	prepMinutes: number | null;
};

export async function findMealPlansInRange(
	ctx: Ctx,
	startDate: string,
	endDate: string,
): Promise<MealPlanRow[]> {
	const db = getDb();
	return db
		.select({
			id: mealPlans.id,
			plannedDate: mealPlans.plannedDate,
			recipeId: mealPlans.recipeId,
			recipeTitle: recipes.title,
			prepMinutes: recipes.prepMinutes,
		})
		.from(mealPlans)
		.innerJoin(recipes, eq(mealPlans.recipeId, recipes.id))
		.where(
			and(
				eq(mealPlans.householdId, ctx.householdId),
				gte(mealPlans.plannedDate, startDate),
				lte(mealPlans.plannedDate, endDate),
			),
		)
		.orderBy(asc(mealPlans.plannedDate), asc(mealPlans.createdAt));
}

export async function insertMealPlanEntry(
	ctx: Ctx,
	plannedDate: string,
	recipeId: string,
): Promise<void> {
	const db = getDb();
	await db
		.insert(mealPlans)
		.values({
			householdId: ctx.householdId,
			plannedDate,
			recipeId,
		})
		.onConflictDoNothing();
}

export async function deleteMealPlanEntry(
	ctx: Ctx,
	entryId: string,
): Promise<boolean> {
	const db = getDb();
	const deleted = await db
		.delete(mealPlans)
		.where(
			and(
				eq(mealPlans.id, entryId),
				eq(mealPlans.householdId, ctx.householdId),
			),
		)
		.returning({ id: mealPlans.id });
	return deleted.length > 0;
}
