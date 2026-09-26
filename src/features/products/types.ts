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

export type BarcodeLookupResult =
	| {
			status: "pantry_item";
			barcode: string;
			item: {
				id: string;
				location: StorageLocation;
				status: string;
				productId: string;
				productName: string;
				productBrand: string | null;
				productKind: ProductKind;
				productCategory: string | null;
				imageUrl: string | null;
			};
	  }
	| {
			status: "catalog_product";
			barcode: string;
			product: ProductSearchResult;
	  }
	| {
			status: "open_food_facts";
			barcode: string;
			product: {
				name: string;
				brand: string | null;
				category: string | null;
				imageUrl: string | null;
				kind: ProductKind;
			};
	  }
	| {
			status: "not_found";
			barcode: string;
	  };
