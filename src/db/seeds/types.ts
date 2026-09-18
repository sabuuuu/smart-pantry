import type { ProductKind, StorageLocation } from "../schema/products.ts";

export type SeedProductAlias = {
	alias: string;
	lang?: string;
};

export type SeedProduct = {
	name: string;
	brand?: string;
	kind: ProductKind;
	category: string;
	isStaple?: boolean;
	defaultLocation?: StorageLocation;
	defaultUnit?: string;
	shelfLifePantry?: number;
	shelfLifeFridge?: number;
	shelfLifeFreezer?: number;
	shelfLifeOpened?: number;
	aliases?: SeedProductAlias[];
};

export type ManufacturerSeed = {
	brand: string;
	products: Omit<SeedProduct, "brand">[];
};
