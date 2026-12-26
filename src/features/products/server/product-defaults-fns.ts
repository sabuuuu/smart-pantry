import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	type SuggestProductDefaultsResult,
	suggestProductDefaults,
} from "../services/product-defaults-service";

const suggestDefaultsSchema = z.object({
	householdId: z.string().uuid(),
	name: z.string().trim().min(2).max(120),
	brand: z.string().trim().max(80).optional(),
	locale: z.enum(["en", "fr"]).optional().default("en"),
});

export const suggestProductDefaultsFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => suggestDefaultsSchema.parse(data))
	.handler(async ({ data }): Promise<SuggestProductDefaultsResult> => {
		const ctx = await requireHousehold(data.householdId);
		return suggestProductDefaults(ctx, {
			name: data.name,
			brand: data.brand,
			locale: data.locale,
		});
	});
