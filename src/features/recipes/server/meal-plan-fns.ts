import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	type FillWeekResult,
	fillWeekMealPlan,
} from "../services/meal-plan-ai-service";
import {
	addMealPlan,
	listMealPlans,
	removeMealPlan,
} from "../services/meal-plan-service";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const listMealPlansSchema = z.object({
	householdId: z.string().uuid(),
	startDate: isoDate,
	endDate: isoDate,
});

export const addMealPlanSchema = z.object({
	householdId: z.string().uuid(),
	plannedDate: isoDate,
	recipeId: z.string().uuid(),
});

export const removeMealPlanSchema = z.object({
	householdId: z.string().uuid(),
	entryId: z.string().uuid(),
});

export const fillWeekPlanSchema = z.object({
	householdId: z.string().uuid(),
	weekDates: z.array(isoDate).length(7),
	locale: z.enum(["en", "fr"]).optional().default("en"),
});

export const getMealPlansFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => listMealPlansSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return listMealPlans(ctx, data.startDate, data.endDate);
	});

export const addMealPlanFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => addMealPlanSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return addMealPlan(ctx, data.plannedDate, data.recipeId);
	});

export const removeMealPlanFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => removeMealPlanSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return removeMealPlan(ctx, data.entryId);
	});

export const fillWeekPlanFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => fillWeekPlanSchema.parse(data))
	.handler(async ({ data }): Promise<FillWeekResult> => {
		const ctx = await requireHousehold(data.householdId);
		return fillWeekMealPlan(ctx, data.weekDates, data.locale);
	});
