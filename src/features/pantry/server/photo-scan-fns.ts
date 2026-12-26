import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireHousehold } from "~/features/household/server";
import { appErrorMiddleware } from "~/shared/lib/app-error-middleware";
import {
	bulkAddScannedItems,
	type PhotoScanResult,
	parsePantryText,
	scanPantryPhoto,
} from "../services/photo-scan-service";

const scanPhotoSchema = z.object({
	householdId: z.string().uuid(),
	mediaType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]),
	base64: z.string().min(20),
	locale: z.enum(["en", "fr"]).optional().default("en"),
});

const parsePantryTextSchema = z.object({
	householdId: z.string().uuid(),
	text: z.string().trim().min(2).max(2000),
	locale: z.enum(["en", "fr"]).optional().default("en"),
});

const bulkAddSchema = z.object({
	householdId: z.string().uuid(),
	items: z
		.array(
			z.object({
				name: z.string().trim().min(1).max(100),
				quantity: z.string().trim().max(20).nullable(),
				unit: z.string().trim().max(20).nullable(),
				location: z.enum(["pantry", "fridge", "freezer", "counter"]),
				expiresInDays: z.number().int().min(0).max(3650).nullable(),
				kind: z.enum([
					"food",
					"drink",
					"cleaning",
					"hygiene",
					"household",
					"pet",
					"other",
				]),
				matchedProductId: z.string().uuid().nullable(),
			}),
		)
		.min(1)
		.max(40),
});

export const scanPantryPhotoFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => scanPhotoSchema.parse(data))
	.handler(async ({ data }): Promise<PhotoScanResult> => {
		const ctx = await requireHousehold(data.householdId);
		return scanPantryPhoto(ctx, {
			image: { mediaType: data.mediaType, base64: data.base64 },
			locale: data.locale,
		});
	});

export const parsePantryTextFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => parsePantryTextSchema.parse(data))
	.handler(async ({ data }): Promise<PhotoScanResult> => {
		const ctx = await requireHousehold(data.householdId);
		return parsePantryText(ctx, { text: data.text, locale: data.locale });
	});

export const bulkAddScannedItemsFn = createServerFn({ method: "POST" })
	.middleware([appErrorMiddleware])
	.validator((data: unknown) => bulkAddSchema.parse(data))
	.handler(async ({ data }) => {
		const ctx = await requireHousehold(data.householdId);
		return bulkAddScannedItems(ctx, data.items);
	});
