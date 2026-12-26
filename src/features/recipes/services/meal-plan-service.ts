import type { Ctx } from "~/features/household";
import { NotFoundError } from "~/shared/lib/errors";
import {
	deleteMealPlanEntry,
	findMealPlansInRange,
	insertMealPlanEntry,
	type MealPlanRow,
} from "../db/meal-plan-queries";
import { findRecipeById } from "../db/recipe-queries";

export type { MealPlanRow };
export { getWeekDates, toIsoDay } from "./week-dates";

export async function listMealPlans(
	ctx: Ctx,
	startDate: string,
	endDate: string,
): Promise<MealPlanRow[]> {
	return findMealPlansInRange(ctx, startDate, endDate);
}

export async function addMealPlan(
	ctx: Ctx,
	plannedDate: string,
	recipeId: string,
): Promise<{ success: true }> {
	const recipe = await findRecipeById(ctx, recipeId);
	if (!recipe) throw new NotFoundError("Recipe not found");
	await insertMealPlanEntry(ctx, plannedDate, recipeId);
	return { success: true };
}

export async function removeMealPlan(
	ctx: Ctx,
	entryId: string,
): Promise<{ success: true }> {
	const deleted = await deleteMealPlanEntry(ctx, entryId);
	if (!deleted) throw new NotFoundError("Meal plan entry not found");
	return { success: true };
}
