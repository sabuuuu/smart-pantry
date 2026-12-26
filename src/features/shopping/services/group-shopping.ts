import type { StorageLocation } from "~/db/schema/products.ts";
import type { ShoppingItemWithProduct } from "../types";

export type ShoppingGroupMode = "none" | "location" | "category";

export type ShoppingGroup = {
	key: string;
	location?: StorageLocation;
	items: ShoppingItemWithProduct[];
};

const LOCATION_ORDER: Record<StorageLocation, number> = {
	fridge: 0,
	counter: 1,
	pantry: 2,
	freezer: 3,
};

/**
 * Groups unchecked shopping items by storage location (aisle proxy) or product
 * category so walking through a supermarket stays linear.
 */
export function groupShoppingItems(
	items: ShoppingItemWithProduct[],
	mode: ShoppingGroupMode,
): ShoppingGroup[] {
	if (mode === "none" || items.length === 0) {
		return [{ key: "__all__", items }];
	}

	const map = new Map<string, ShoppingGroup>();

	for (const item of items) {
		const rawKey =
			mode === "location"
				? (item.productDefaultLocation ?? "__other__")
				: item.productCategory?.trim().toLowerCase() || "__other__";

		const existing = map.get(rawKey);
		if (existing) {
			existing.items.push(item);
		} else {
			map.set(rawKey, {
				key: rawKey,
				location:
					mode === "location"
						? (item.productDefaultLocation ?? undefined)
						: undefined,
				items: [item],
			});
		}
	}

	return [...map.values()].sort((a, b) => {
		if (a.key === "__other__") return 1;
		if (b.key === "__other__") return -1;
		if (mode === "location" && a.location && b.location) {
			return LOCATION_ORDER[a.location] - LOCATION_ORDER[b.location];
		}
		return a.key.localeCompare(b.key);
	});
}
