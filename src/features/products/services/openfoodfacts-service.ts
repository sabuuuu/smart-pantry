import type { ProductKind } from "../types";

export type OpenFoodFactsProduct = {
	name: string;
	brand: string | null;
	category: string | null;
	imageUrl: string | null;
	kind: ProductKind;
};

/**
 * Safely parses raw product JSON from the OpenFoodFacts v2 API.
 * Returns null if the data has no valid product or name.
 */
export function parseOpenFoodFactsProduct(
	data: unknown,
	preferredLocale = "en",
): OpenFoodFactsProduct | null {
	if (typeof data !== "object" || data === null) {
		return null;
	}

	const root = data as Record<string, unknown>;
	if (
		root.status !== 1 ||
		typeof root.product !== "object" ||
		root.product === null
	) {
		return null;
	}

	const p = root.product as Record<string, unknown>;

	// Resolve product name with locale preference
	let name: string | null = null;
	if (preferredLocale === "fr") {
		name =
			getString(p.product_name_fr) ||
			getString(p.product_name) ||
			getString(p.product_name_en) ||
			getString(p.generic_name_fr) ||
			getString(p.generic_name);
	} else {
		name =
			getString(p.product_name_en) ||
			getString(p.product_name) ||
			getString(p.product_name_fr) ||
			getString(p.generic_name_en) ||
			getString(p.generic_name);
	}

	if (!name || name.trim().length === 0) {
		return null;
	}

	// Resolve brand (take primary brand from comma-separated list)
	let brand: string | null = null;
	const brandsStr = getString(p.brands);
	if (brandsStr) {
		const firstBrand = brandsStr.split(",")[0]?.trim();
		if (firstBrand) brand = firstBrand;
	}
	if (!brand) {
		brand = getString(p.brand_owner);
	}

	// Resolve category (clean prefix e.g. "en:" or "fr:")
	let category: string | null = null;
	const categoriesStr = getString(p.categories);
	if (categoriesStr) {
		const rawCat = categoriesStr.split(",")[0]?.trim();
		if (rawCat) {
			category = rawCat.replace(/^[a-z]{2}:/, "").trim();
		}
	}

	// Resolve image
	const imageUrl =
		getString(p.image_front_small_url) ||
		getString(p.image_front_url) ||
		getString(p.image_url);

	// Infer product kind from categories
	const kind = inferProductKind(categoriesStr, p.categories_tags);

	return {
		name: name.trim(),
		brand: brand ? brand.trim() : null,
		category: category ? category.trim() : null,
		imageUrl: imageUrl ? imageUrl.trim() : null,
		kind,
	};
}

function getString(val: unknown): string | null {
	if (typeof val === "string" && val.trim().length > 0) {
		return val.trim();
	}
	return null;
}

function inferProductKind(
	categoriesStr: string | null,
	categoriesTags: unknown,
): ProductKind {
	const tags: string[] = [];
	if (categoriesStr) tags.push(categoriesStr.toLowerCase());
	if (Array.isArray(categoriesTags)) {
		for (const t of categoriesTags) {
			if (typeof t === "string") tags.push(t.toLowerCase());
		}
	}

	const all = tags.join(" ");

	if (
		/(beverage|drink|boisson|water|soda|juice|jus|eau|tea|thé|cafe|coffee|café|beer|bière|wine|vin)/i.test(
			all,
		)
	) {
		return "drink";
	}
	if (
		/(cleaning|entretien|detergent|détergent|lessive|vaisselle|nettoyant)/i.test(
			all,
		)
	) {
		return "cleaning";
	}
	if (
		/(hygiene|hygiène|cosmetic|cosmétique|dentifrice|shampoo|shampoing|savon|deodorant|déodorant)/i.test(
			all,
		)
	) {
		return "hygiene";
	}
	if (/(pet|animal|animaux|cat|chat|dog|chien)/i.test(all)) {
		return "pet";
	}

	return "food";
}

/**
 * Fetches product metadata from the OpenFoodFacts public API.
 */
export async function fetchOpenFoodFactsProduct(
	barcode: string,
	preferredLocale = "en",
): Promise<OpenFoodFactsProduct | null> {
	const cleaned = barcode.trim();
	if (!/^\d{4,18}$/.test(cleaned)) {
		return null;
	}

	try {
		const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(cleaned)}.json`;
		const response = await fetch(url, {
			headers: {
				"User-Agent":
					"SmartPantry - Web - Version 1.0 (https://smart-pantry.app)",
				Accept: "application/json",
			},
			signal: AbortSignal.timeout(5000),
		});

		if (!response.ok) {
			return null;
		}

		const data: unknown = await response.json();
		return parseOpenFoodFactsProduct(data, preferredLocale);
	} catch {
		return null;
	}
}
