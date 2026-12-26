import type { StorageLocation } from "~/db/schema/products.ts";

export type ShoppingReason = "manual" | "ran_out" | "recipe" | "expiring";

export type ShoppingItemWithProduct = {
	id: string;
	householdId: string;
	productId: string | null;
	label: string | null;
	reason: ShoppingReason;
	sourceRecipeId: string | null;
	sourceRecipeTitle: string | null;
	quantity: string | null;
	unit: string | null;
	isChecked: boolean;
	addedBy: string | null;
	checkedBy: string | null;
	productName: string | null;
	productBrand: string | null;
	productCategory: string | null;
	productDefaultLocation: StorageLocation | null;
	createdAt: Date | string;
	checkedAt: Date | string | null;
};
