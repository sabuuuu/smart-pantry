import type { Ctx } from "~/features/household";
import {
	createCustomProduct,
	searchProducts,
} from "~/features/products/server";
import {
	type AnthropicImageInput,
	callAnthropicMessages,
} from "~/shared/lib/anthropic-client";
import {
	type ParsedGroceryItem,
	parseGroceryItemsJson,
	parseGroceryTextWithLlm,
} from "~/shared/lib/grocery-text-parser";
import { aiAssistantRateLimiter } from "~/shared/lib/rate-limiter";
import { addDays, formatIsoDate } from "./expiry-service";
import { addPantryItem } from "./pantry-service";

export const MAX_PHOTO_BASE64_LENGTH = 4 * 1024 * 1024;
const MATCH_SCORE_THRESHOLD = 0.55;

export type ScannedPantryCandidate = {
	tempId: string;
	name: string;
	quantity: string | null;
	unit: string | null;
	location: "pantry" | "fridge" | "freezer" | "counter";
	expiresInDays: number | null;
	kind:
		| "food"
		| "drink"
		| "cleaning"
		| "hygiene"
		| "household"
		| "pet"
		| "other";
	matchedProductId: string | null;
	matchedProductName: string | null;
};

export type PhotoScanResult =
	| { ok: true; items: ScannedPantryCandidate[] }
	| { ok: false; errorCode: "too_large" | "rate_limited" | "failed" };

export function parsePhotoItemsResponse(
	rawContent: string,
): ParsedGroceryItem[] {
	return parseGroceryItemsJson(rawContent);
}

async function matchCandidates(
	ctx: Ctx,
	items: ParsedGroceryItem[],
): Promise<ScannedPantryCandidate[]> {
	const results: ScannedPantryCandidate[] = [];

	for (let i = 0; i < items.length; i += 1) {
		const item = items[i];
		if (!item) continue;

		let matchedProductId: string | null = null;
		let matchedProductName: string | null = null;
		try {
			const found = await searchProducts(ctx, item.name, { limit: 1 });
			const top = found[0];
			if (top && top.score >= MATCH_SCORE_THRESHOLD) {
				matchedProductId = top.id;
				matchedProductName = top.name;
			}
		} catch {
			// Best-effort match; user can add as custom product.
		}

		results.push({
			tempId: `${i}-${item.name.toLowerCase()}`,
			name: item.name,
			quantity: item.quantity ?? null,
			unit: item.unit ?? null,
			location: item.location ?? "pantry",
			expiresInDays: item.expiresInDays ?? null,
			kind: item.kind ?? "food",
			matchedProductId,
			matchedProductName,
		});
	}

	return results;
}

/**
 * Extracts grocery items from a receipt or fridge photo via Anthropic vision
 * and matches each row against the household's catalog for one-tap review.
 */
export async function scanPantryPhoto(
	ctx: Ctx,
	params: {
		image: AnthropicImageInput;
		locale: "en" | "fr";
	},
): Promise<PhotoScanResult> {
	if (params.image.base64.length > MAX_PHOTO_BASE64_LENGTH) {
		return { ok: false, errorCode: "too_large" };
	}
	const limit = aiAssistantRateLimiter.check(ctx.householdId);
	if (!limit.allowed) return { ok: false, errorCode: "rate_limited" };

	const language = params.locale === "fr" ? "French" : "English";
	const system = `You identify groceries, food, and household products from a supermarket receipt or fridge/pantry shelf photo.
Respond in ${language} strictly with valid JSON (no markdown fences):
{
  "items": [
    {
      "name": "Milk",
      "quantity": "1",
      "unit": "L",
      "location": "fridge",
      "expiresInDays": 7,
      "kind": "food"
    }
  ]
}
Rules:
- Expand cryptic receipt abbreviations into readable product names.
- Omit totals, taxes, store names, payment lines, and non-product text.
- location must be one of: pantry, fridge, freezer, counter.
- kind must be one of: food, drink, cleaning, hygiene, household, pet, other.
- Only include expiresInDays if you can reasonably estimate shelf life for fresh items (e.g. milk 7, berries 4), else null.
- Return at most 30 distinct items.`;

	try {
		const raw = await callAnthropicMessages({
			system,
			user: "List every grocery or household product visible in this image.",
			images: [params.image],
			maxTokens: 1536,
			timeoutMs: 30_000,
		});
		if (!raw) return { ok: false, errorCode: "failed" };

		const parsed = parsePhotoItemsResponse(raw);
		const matched = await matchCandidates(ctx, parsed);
		return { ok: true, items: matched };
	} catch (error) {
		console.error("Failed to scan pantry photo:", error);
		return { ok: false, errorCode: "failed" };
	}
}

/**
 * Parses pasted or dictated grocery text and matches candidates to the catalog
 * for the same review-before-save flow as photo scans.
 */
export async function parsePantryText(
	ctx: Ctx,
	params: { text: string; locale: "en" | "fr" },
): Promise<PhotoScanResult> {
	const limit = aiAssistantRateLimiter.check(ctx.householdId);
	if (!limit.allowed) return { ok: false, errorCode: "rate_limited" };

	try {
		const parsed = await parseGroceryTextWithLlm(params);
		if (!parsed) return { ok: false, errorCode: "failed" };

		const matched = await matchCandidates(ctx, parsed);
		return { ok: true, items: matched };
	} catch (error) {
		console.error("Failed to parse pantry text:", error);
		return { ok: false, errorCode: "failed" };
	}
}

export async function bulkAddScannedItems(
	ctx: Ctx,
	items: Array<{
		name: string;
		quantity: string | null;
		unit: string | null;
		location: "pantry" | "fridge" | "freezer" | "counter";
		expiresInDays: number | null;
		kind:
			| "food"
			| "drink"
			| "cleaning"
			| "hygiene"
			| "household"
			| "pet"
			| "other";
		matchedProductId: string | null;
	}>,
): Promise<{ addedCount: number }> {
	let addedCount = 0;

	for (const item of items) {
		let productId = item.matchedProductId;
		if (!productId) {
			const created = await createCustomProduct(ctx, {
				name: item.name,
				kind: item.kind,
				defaultLocation: item.location,
				defaultUnit: item.unit ?? undefined,
			});
			productId = created.id;
		}

		const expiresAt =
			item.expiresInDays !== null
				? formatIsoDate(addDays(new Date(), item.expiresInDays))
				: undefined;

		await addPantryItem(ctx, {
			productId,
			location: item.location,
			status: "in_stock",
			quantity: item.quantity,
			unit: item.unit,
			expiresAt,
		});
		addedCount += 1;
	}

	return { addedCount };
}
