import { BEVERAGE_MANUFACTURERS } from "./beverage-brands.ts";
import { FOOD_MANUFACTURERS } from "./food-brands.ts";
import { GENERIC_STAPLES } from "./generic-staples.ts";
import { GROCERY_MANUFACTURERS } from "./grocery-brands.ts";
import { HOME_MANUFACTURERS } from "./home-brands.ts";
import { HOUSEHOLD_STAPLES } from "./household-staples.ts";
import { HYGIENE_STAPLES } from "./hygiene-staples.ts";
import type { ManufacturerSeed, SeedProduct } from "./types.ts";

export * from "./types.ts";

export const ALL_MANUFACTURERS: ManufacturerSeed[] = [
	...FOOD_MANUFACTURERS,
	...BEVERAGE_MANUFACTURERS,
	...GROCERY_MANUFACTURERS,
	...HOME_MANUFACTURERS,
];

function flattenManufacturers(
	manufacturers: ManufacturerSeed[],
): SeedProduct[] {
	return manufacturers.flatMap((m) =>
		m.products.map((p) => ({
			...p,
			brand: m.brand,
		})),
	);
}

export const ALL_SEED_PRODUCTS: SeedProduct[] = [
	...flattenManufacturers(ALL_MANUFACTURERS),
	...GENERIC_STAPLES,
	...HYGIENE_STAPLES,
	...HOUSEHOLD_STAPLES,
];
