import type {
	Product,
	ProductAlias,
	ProductKind,
	StorageLocation,
} from "~/db/schema/products.ts";

export type { Product, ProductAlias, ProductKind, StorageLocation };

export type ProductSearchResult = {
	id: string;
	name: string;
	brand: string | null;
	kind: ProductKind;
	category: string | null;
	isStaple: boolean;
	defaultLocation: StorageLocation | null;
	defaultUnit: string | null;
	shelfLifePantry: number | null;
	shelfLifeFridge: number | null;
	shelfLifeFreezer: number | null;
	shelfLifeOpened: number | null;
	matchedAlias: string | null;
	score: number;
	isHouseholdCustom: boolean;
};
