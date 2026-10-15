import { describe, expect, it } from "vitest";
import { ALL_SEED_PRODUCTS } from "./index.ts";

/**
 * Mirrors the database's `norm()` (bootstrap.ts): unaccent, lowercase, collapse
 * whitespace, trim. Products are unique on it.
 */
function norm(text: string): string {
	return text
		.normalize("NFD")
		.replace(/\p{M}/gu, "")
		.toLowerCase()
		.replace(/\s+/g, " ")
		.trim();
}

function duplicates(values: string[]): string[] {
	const seen = new Set<string>();
	return values.filter((value) => {
		if (seen.has(value)) return true;
		seen.add(value);
		return false;
	});
}

describe("seed catalog", () => {
	// A clash is silent: the seed's insert skips the second product, then looks
	// the name up and hangs the second one's aliases on the first.
	it("has no two products with the same normalised name", () => {
		expect(duplicates(ALL_SEED_PRODUCTS.map((p) => norm(p.name)))).toEqual([]);
	});

	it("has no repeated alias within a product", () => {
		for (const product of ALL_SEED_PRODUCTS) {
			const aliases = (product.aliases ?? []).map((a) => norm(a.alias));
			expect({ product: product.name, repeated: duplicates(aliases) }).toEqual({
				product: product.name,
				repeated: [],
			});
		}
	});
});
