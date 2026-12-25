import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { getWasteStatsSchema, markPantryItemWastedSchema } from "../schema";
import { markItemWasted } from "../services/pantry-service";
import { getWasteStats, type WasteStats } from "../services/waste-service";

export const getWasteStatsFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getWasteStatsSchema.parse(data))
	.handler(async ({ data }): Promise<WasteStats> => {
		const ctx = await requireHousehold(data.householdId);
		return getWasteStats(ctx, data.days);
	});

export const markPantryItemWastedFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => markPantryItemWastedSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return markItemWasted(ctx, data.itemId);
	});
