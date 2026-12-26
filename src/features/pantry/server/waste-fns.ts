import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	getWasteStatsSchema,
	markPantryItemWastedSchema,
	undoPantryItemWastedSchema,
} from "../schema";
import {
	markItemWasted,
	undoItemWasted,
} from "../services/pantry-item-service";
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

export const undoPantryItemWastedFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => undoPantryItemWastedSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return undoItemWasted(ctx, data.itemId, data.previousStatus, data.eventId);
	});
