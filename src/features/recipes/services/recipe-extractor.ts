import { extractSearchTermFromIngredient } from "./ingredient-cleaner";

export type ExtractedIngredient = {
	name: string;
	quantity?: string;
	unit?: string;
	optional?: boolean;
};

export type ExtractedRecipe = {
	title: string;
	prepMinutes: number | null;
	servings: number | null;
	ingredients: ExtractedIngredient[];
	instructions: string | null;
	sourceUrl: string | null;
};

/**
 * Extracts a Recipe from webpage HTML by searching for schema.org/Recipe JSON-LD.
 * Returns null if no valid Recipe JSON-LD is found.
 */
export function extractRecipeFromJsonLd(
	html: string,
	sourceUrl?: string,
): ExtractedRecipe | null {
	const scriptRegex =
		/<script\s+[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
	let match: RegExpExecArray | null = null;

	while (true) {
		match = scriptRegex.exec(html);
		if (!match) break;

		const jsonContent = match[1]?.trim();
		if (!jsonContent) continue;

		try {
			const parsed: unknown = JSON.parse(jsonContent);
			const recipeObj = findRecipeObject(parsed);
			if (recipeObj) {
				const extracted = transformRecipeObject(recipeObj, sourceUrl);
				if (extracted && extracted.ingredients.length > 0) {
					return extracted;
				}
			}
		} catch {
			// Malformed JSON-LD script, skip to next
		}
	}

	return null;
}

function findRecipeObject(data: unknown): Record<string, unknown> | null {
	if (typeof data !== "object" || data === null) return null;

	if (Array.isArray(data)) {
		for (const item of data) {
			const found = findRecipeObject(item);
			if (found) return found;
		}
		return null;
	}

	const record = data as Record<string, unknown>;

	// Check if this object is a Recipe
	const typeVal = record["@type"];
	if (
		typeVal === "Recipe" ||
		(Array.isArray(typeVal) && typeVal.includes("Recipe"))
	) {
		return record;
	}

	// Check if there is a @graph array (common in WordPress/Yoast)
	if (Array.isArray(record["@graph"])) {
		for (const item of record["@graph"]) {
			const found = findRecipeObject(item);
			if (found) return found;
		}
	}

	return null;
}

function transformRecipeObject(
	obj: Record<string, unknown>,
	sourceUrl?: string,
): ExtractedRecipe | null {
	const rawTitle = obj.name || obj.headline;
	if (typeof rawTitle !== "string" || !rawTitle.trim()) {
		return null;
	}

	const title = rawTitle.trim();
	const prepMinutes =
		parseIsoDuration(obj.prepTime) ||
		parseIsoDuration(obj.totalTime) ||
		parseIsoDuration(obj.cookTime);

	const servings = parseRecipeYield(obj.recipeYield);
	const instructions = parseInstructions(obj.recipeInstructions);

	// Extract and parse ingredients
	const rawIngredients = Array.isArray(obj.recipeIngredient)
		? obj.recipeIngredient
		: typeof obj.recipeIngredient === "string"
			? [obj.recipeIngredient]
			: [];

	const ingredients: ExtractedIngredient[] = [];
	for (const raw of rawIngredients) {
		if (typeof raw !== "string" || !raw.trim()) continue;
		const parsed = parseStructuredIngredient(raw);
		if (parsed) {
			ingredients.push(parsed);
		}
	}

	return {
		title,
		prepMinutes,
		servings,
		ingredients,
		instructions,
		sourceUrl: sourceUrl ?? null,
	};
}

export function parseIsoDuration(val: unknown): number | null {
	if (typeof val === "number" && val > 0) return Math.round(val);
	if (typeof val !== "string" || !val.trim()) return null;

	const str = val.trim();

	// ISO 8601 duration: e.g. PT1H30M, PT45M, P0DT0H20M
	const isoMatch = str.match(
		/P?(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/i,
	);
	if (isoMatch) {
		const days = Number.parseInt(isoMatch[1] ?? "0", 10);
		const hours = Number.parseInt(isoMatch[2] ?? "0", 10);
		const minutes = Number.parseInt(isoMatch[3] ?? "0", 10);
		const total = days * 1440 + hours * 60 + minutes;
		if (total > 0) return total;
	}

	// Plain text duration: e.g. "30 min", "1 hr 15 min"
	const minMatch = str.match(/(\d+)\s*(?:min|m|minute|minutes)/i);
	if (minMatch) {
		const mins = Number.parseInt(minMatch[1] ?? "0", 10);
		if (mins > 0) return mins;
	}

	const digitsOnly = str.match(/^\d+$/);
	if (digitsOnly) {
		const n = Number.parseInt(digitsOnly[0], 10);
		if (n > 0 && n <= 1440) return n;
	}

	return null;
}

export function parseRecipeYield(val: unknown): number | null {
	if (typeof val === "number" && val > 0) return Math.round(val);
	if (Array.isArray(val) && val.length > 0) {
		return parseRecipeYield(val[0]);
	}
	if (typeof val !== "string") return null;

	const match = val.match(/\d+/);
	if (match) {
		const n = Number.parseInt(match[0], 10);
		return n > 0 && n <= 100 ? n : null;
	}
	return null;
}

function parseInstructions(val: unknown): string | null {
	if (typeof val === "string") return val.trim() || null;
	if (!Array.isArray(val)) return null;

	const lines: string[] = [];
	for (const step of val) {
		if (typeof step === "string" && step.trim()) {
			lines.push(step.trim());
		} else if (typeof step === "object" && step !== null) {
			const s = step as Record<string, unknown>;
			const text = typeof s.text === "string" ? s.text : s.name;
			if (typeof text === "string" && text.trim()) {
				lines.push(text.trim());
			}
		}
	}

	return lines.length > 0 ? lines.join("\n\n") : null;
}

const QUANTITY_UNIT_REGEX =
	/^(\d+(?:[.,]\d+)?(?:\/\d+)?|\d+\s+\d+\/\d+|\u00BC|\u00BD|\u00BE|\u2153|\u2154)\s*([a-zA-ZÀ-ÿ.]+)?/i;

export function parseStructuredIngredient(
	raw: string,
): ExtractedIngredient | null {
	const trimmed = raw.trim();
	if (!trimmed) return null;

	const isOptional = /\((?:optionnel|optional)\)/i.test(trimmed);
	const cleanedRaw = trimmed.replace(/\((?:optionnel|optional)\)/gi, "").trim();

	const cleanName = extractSearchTermFromIngredient(cleanedRaw);
	if (!cleanName) return null;

	let quantity: string | undefined;
	let unit: string | undefined;

	const qtyMatch = cleanedRaw.match(QUANTITY_UNIT_REGEX);
	if (qtyMatch?.[1]) {
		quantity = qtyMatch[1].trim();
		const rawUnit = qtyMatch[2]?.trim();
		if (rawUnit && rawUnit.toLowerCase() !== cleanName.toLowerCase()) {
			unit = rawUnit;
		}
	}

	return {
		name: cleanName,
		quantity: quantity || undefined,
		unit: unit || undefined,
		optional: isOptional || undefined,
	};
}
