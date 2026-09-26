import { z } from "zod";
import { getEnv } from "~/env";
import type { ExtractedRecipe } from "./recipe-extractor";

const llmRecipeSchema = z.object({
	title: z.string().trim().min(1).max(120),
	prepMinutes: z.number().int().positive().nullable().optional(),
	servings: z.number().int().positive().nullable().optional(),
	ingredients: z
		.array(
			z.object({
				name: z.string().trim().min(1).max(120),
				quantity: z.string().trim().nullable().optional(),
				unit: z.string().trim().nullable().optional(),
				optional: z.boolean().optional(),
			}),
		)
		.min(1),
	instructions: z.string().trim().nullable().optional(),
});

/**
 * Strips HTML tags, scripts, and navigation to extract readable recipe text.
 */
export function cleanHtmlToText(html: string): string {
	let text = html;
	// Remove script, style, head, nav, header, footer tags and their content
	text = text.replace(
		/<(script|style|head|nav|header|footer|svg)[\s\S]*?<\/\1>/gi,
		" ",
	);
	// Remove HTML comments
	text = text.replace(/<!--[\s\S]*?-->/g, " ");
	// Replace block elements with linebreaks
	text = text.replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n");
	text = text.replace(/<br\s*\/?>/gi, "\n");
	// Strip all remaining HTML tags
	text = text.replace(/<[^>]+>/g, " ");
	// Decode common HTML entities
	text = text
		.replace(/&nbsp;/gi, " ")
		.replace(/&amp;/gi, "&")
		.replace(/&lt;/gi, "<")
		.replace(/&gt;/gi, ">")
		.replace(/&quot;/gi, '"')
		.replace(/&#39;/gi, "'");
	// Normalize whitespace
	text = text.replace(/[ \t]+/g, " ");
	text = text.replace(/\n\s*\n/g, "\n\n");
	return text.trim().slice(0, 10_000);
}

/**
 * Fallback parser using OpenRouter LLM for unstructured recipe web pages (D20).
 * Prompts carry recipe text only, never household data.
 * If OPENROUTER_API_KEY is not configured or request fails, returns null.
 */
export async function extractRecipeWithLlm(
	html: string,
	sourceUrl?: string,
): Promise<ExtractedRecipe | null> {
	let apiKey: string | undefined;
	let model = "anthropic/claude-opus-5";

	try {
		const env = getEnv();
		apiKey = env.OPENROUTER_API_KEY;
		if (env.OPENROUTER_MODEL) model = env.OPENROUTER_MODEL;
	} catch {
		return null;
	}

	if (!apiKey) {
		return null;
	}

	const cleanedText = cleanHtmlToText(html);
	if (cleanedText.length < 50) {
		return null;
	}

	const systemPrompt = `You are a specialized recipe extractor. Extract the recipe from the provided page text into valid JSON matching this schema:
{
  "title": "string (name of the dish)",
  "prepMinutes": "number (total or prep minutes) or null",
  "servings": "number or null",
  "ingredients": [
    {
      "name": "string (ingredient name only, e.g. 'farine', 'citron')",
      "quantity": "string or null (e.g. '200', '1/2')",
      "unit": "string or null (e.g. 'g', 'ml', 'cuillère à soupe')",
      "optional": "boolean (true if explicitly marked optional)"
    }
  ],
  "instructions": "string (numbered or step-by-step instructions) or null"
}
Respond ONLY with the JSON object. Do not include markdown code block syntax or explanations.`;

	try {
		const response = await fetch(
			"https://openrouter.ai/api/v1/chat/completions",
			{
				method: "POST",
				headers: {
					Authorization: `Bearer ${apiKey}`,
					"Content-Type": "application/json",
					"HTTP-Referer": "https://smart-pantry.app",
					"X-Title": "Smart Pantry",
				},
				body: JSON.stringify({
					model,
					messages: [
						{ role: "system", content: systemPrompt },
						{ role: "user", content: cleanedText },
					],
					temperature: 0.1,
				}),
				signal: AbortSignal.timeout(15_000),
			},
		);

		if (!response.ok) {
			return null;
		}

		const data: unknown = await response.json();
		const rawContent = (
			data as { choices?: Array<{ message?: { content?: string } }> }
		)?.choices?.[0]?.message?.content?.trim();

		if (!rawContent) return null;

		// Strip potential markdown backticks ```json ... ```
		const jsonText = rawContent
			.replace(/^```(?:json)?\s*/i, "")
			.replace(/\s*```$/, "");
		const parsedJson: unknown = JSON.parse(jsonText);
		const validated = llmRecipeSchema.parse(parsedJson);

		return {
			title: validated.title,
			prepMinutes: validated.prepMinutes ?? null,
			servings: validated.servings ?? null,
			ingredients: validated.ingredients.map((i) => ({
				name: i.name,
				quantity: i.quantity || undefined,
				unit: i.unit || undefined,
				optional: i.optional || undefined,
			})),
			instructions: validated.instructions ?? null,
			sourceUrl: sourceUrl ?? null,
		};
	} catch {
		return null;
	}
}
