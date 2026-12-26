import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import { parseGroceryTextWithLlm } from "~/shared/lib/grocery-text-parser";
import { aiAssistantRateLimiter } from "~/shared/lib/rate-limiter";
import { insertCustomShoppingItem } from "../db/shopping-queries";

const parseShoppingSchema = z.object({
	householdId: z.string().uuid(),
	text: z.string().trim().min(2).max(2000),
	locale: z.enum(["en", "fr"]).optional().default("en"),
});

export type ParseShoppingResult =
	| { ok: true; addedCount: number }
	| { ok: false; errorCode: "rate_limited" | "failed" };

export const parseAndAddShoppingItemsFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => parseShoppingSchema.parse(data))
	.handler(async ({ data }): Promise<ParseShoppingResult> => {
		const ctx = await requireHousehold(data.householdId);
		const limit = aiAssistantRateLimiter.check(ctx.householdId);
		if (!limit.allowed) return { ok: false, errorCode: "rate_limited" };

		try {
			const parsed = await parseGroceryTextWithLlm({
				text: data.text,
				locale: data.locale,
			});
			if (!parsed) return { ok: false, errorCode: "failed" };

			for (const item of parsed) {
				const label = [item.quantity, item.unit, item.name]
					.filter((part): part is string => Boolean(part))
					.join(" ");
				await insertCustomShoppingItem(ctx, { label: label || item.name });
			}
			return { ok: true, addedCount: parsed.length };
		} catch (error) {
			console.error("Failed to parse shopping text:", error);
			return { ok: false, errorCode: "failed" };
		}
	});
