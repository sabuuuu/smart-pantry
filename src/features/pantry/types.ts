import type { PantryItem, StockStatus } from "~/db/schema/pantry.ts";
import type { ProductKind, StorageLocation } from "~/db/schema/products.ts";

export type { PantryItem, StockStatus, StorageLocation };

export type PantryItemDetail = {
	id: string;
	householdId: string;
	productId: string;
	productHouseholdId: string | null;
	productName: string;
	productBrand: string | null;
	productKind: ProductKind;
	productCategory: string | null;
	isStaple: boolean;
	location: StorageLocation;
	status: StockStatus;
	quantity: string | null;
	unit: string | null;
	openedAt: string | null;
	expiresAt: string | null;
	barcode: string | null;
	note: string | null;
	updatedAt: Date;
	daysUntilExpiry: number | null;
	isExpired: boolean;
	isExpiringSoon: boolean;
	/** Household collection names this product belongs to, in display order. */
	collections: string[];
};

export type InShopItem = {
	productId: string;
	productName: string;
	productBrand: string | null;
	productKind: ProductKind;
	isStaple: boolean;
	defaultLocation: StorageLocation | null;
	pantryItemId: string | null;
	pantryStatus: StockStatus | "none";
	pantryLocation: StorageLocation | null;
	pantryQuantity: string | null;
	pantryUnit: string | null;
	expiresAt: string | null;
	daysUntilExpiry: number | null;
	isExpired: boolean;
};
