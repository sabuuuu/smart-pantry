import { z } from "zod";
import {
	callAnthropicMessages,
	stripJsonFences,
} from "~/shared/lib/anthropic-client";

export const parsedGroceryItemSchema = z.object({
	name: z.string().trim().min(1).max(100),
	quantity: z.string().trim().max(20).nullable().optional(),
	unit: z.string().trim().max(20).nullable().optional(),
	location: z
		.enum(["pantry", "fridge", "freezer", "counter"])
		.optional()
		.default("pantry"),
	expiresInDays: z.number().int().min(0).max(3650).nullable().optional(),
	kind: z
		.enum(["food", "drink", "cleaning", "hygiene", "household", "pet", "other"])
		.optional()
		.default("food"),
});

const parsedGroceryPayloadSchema = z.object({
	items: z.array(parsedGroceryItemSchema).max(40),
});

export type ParsedGroceryItem = z.infer<typeof parsedGroceryItemSchema>;

export function parseGroceryItemsJson(rawContent: string): ParsedGroceryItem[] {
	const parsed: unknown = JSON.parse(stripJsonFences(rawContent));
	return parsedGroceryPayloadSchema.parse(parsed).items;
}

/**
 * Parses freeform grocery text (e.g. "milk, 6 eggs, chicken expires Friday")
 * into structured items via Anthropic Messages API. Never includes household IDs.
 */
export async function parseGroceryTextWithLlm(params: {
	text: string;
	locale: "en" | "fr";
	todayIso?: string;
}): Promise<ParsedGroceryItem[] | null> {
	const trimmed = params.text.trim();
	if (trimmed.length < 2) return [];

	const today = params.todayIso ?? new Date().toISOString().slice(0, 10);
	const language = params.locale === "fr" ? "French" : "English";

	const system = `You parse natural-language grocery or pantry lists into clean JSON items.
Today's date is ${today}. Respond in ${language} strictly with valid JSON (no markdown fences):
{
  "items": [
    {
      "name": "Milk",
      "quantity": "1",
      "unit": "L",
      "location": "fridge",
      "expiresInDays": 5,
      "kind": "food"
    }
  ]
}
Rules:
- Keep names short and singular/natural (e.g. "Eggs", "Paper towels").
- location must be one of: pantry, fridge, freezer, counter.
- kind must be one of: food, drink, cleaning, hygiene, household, pet, other.
- Set expiresInDays only if an expiry date/day is explicitly mentioned (convert relative to ${today}), else null.
- Omit quantity/unit (null) if not stated.`;

	const raw = await callAnthropicMessages({
		system,
		user: trimmed.slice(0, 2000),
		maxTokens: 1024,
		timeoutMs: 15_000,
	});
	if (!raw) return null;

	return parseGroceryItemsJson(raw);
}
