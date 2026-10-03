import { createServerFn } from "@tanstack/react-start";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { getMorningDigestSchema } from "../schema";
import { generateMorningDigest } from "../services/digest-service";
import type { MorningDigest } from "../types";

export const getMorningDigestFn = createServerFn({ method: "GET" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => getMorningDigestSchema.parse(data))
	.handler(async ({ data }): Promise<MorningDigest> => {
		const ctx = await requireHousehold(data.householdId);
		return generateMorningDigest(ctx, {
			locale: data.locale,
			maxRecipes: data.maxRecipes,
			maxExpiringDays: data.maxExpiringDays,
		});
	});
