import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
	requireHousehold,
	requireMembership,
} from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { ConflictError } from "~/shared/lib/errors";
import {
	deleteProductShare,
	findSharedHouseholdIds,
	insertProductShare,
} from "../db/product-share-queries";

const getProductSharesSchema = z.object({
	householdId: z.string().uuid(),
	productId: z.string().uuid(),
});

const toggleProductShareSchema = z.object({
	householdId: z.string().uuid(),
	productId: z.string().uuid(),
	targetHouseholdId: z.string().uuid(),
});

export const getProductSharesFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getProductSharesSchema.parse(data))
	.handler(async ({ data }): Promise<string[]> => {
		const ctx = await requireHousehold(data.householdId);
		return findSharedHouseholdIds(ctx, data.productId);
	});

export const shareProductFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => toggleProductShareSchema.parse(data))
	.handler(async ({ data }) => {
		if (data.householdId === data.targetHouseholdId) {
			throw new ConflictError(
				"error.unexpected",
				"Cannot share a product with its own household",
			);
		}
		// Must be a member of BOTH the source and target households (D4).
		const ctx = await requireHousehold(data.householdId);
		await requireMembership(ctx.userId, data.targetHouseholdId);
		await insertProductShare(ctx, data.productId, data.targetHouseholdId);
		return { ok: true as const };
	});

export const unshareProductFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => toggleProductShareSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		await requireMembership(ctx.userId, data.targetHouseholdId);
		await deleteProductShare(ctx, data.productId, data.targetHouseholdId);
		return { ok: true as const };
	});
