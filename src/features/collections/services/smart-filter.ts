import type { CollectionFilter } from "../schema";
import { collectionFilterSchema } from "../schema";

export type FilterablePantryItem = {
	productKind: string;
	isStaple: boolean;
	location: "pantry" | "fridge" | "freezer" | "counter";
	status: "in_stock" | "low" | "out";
	daysUntilExpiry: number | null;
};

/**
 * Safely parses a raw JSONB `collections.filter` value. Returns `null` for
 * manual collections or unrecognized/empty filter shapes.
 */
export function parseCollectionFilter(raw: unknown): CollectionFilter | null {
	if (!raw || typeof raw !== "object") return null;
	const parsed = collectionFilterSchema.safeParse(raw);
	if (!parsed.success) return null;
	const filter = parsed.data;
	const hasRule =
		(filter.kinds && filter.kinds.length > 0) ||
		(filter.locations && filter.locations.length > 0) ||
		(filter.statuses && filter.statuses.length > 0) ||
		typeof filter.expiringWithinDays === "number" ||
		typeof filter.isStaple === "boolean";
	return hasRule ? filter : null;
}

/**
 * Evaluates whether a pantry item matches a smart collection's saved filter.
 * Every active rule is combined with AND; values within a list rule use OR.
 */
export function matchesCollectionFilter(
	item: FilterablePantryItem,
	filter: CollectionFilter,
): boolean {
	if (filter.kinds && filter.kinds.length > 0) {
		if (!filter.kinds.some((k) => k === item.productKind)) return false;
	}
	if (filter.locations && filter.locations.length > 0) {
		if (!filter.locations.some((loc) => loc === item.location)) return false;
	}
	if (filter.statuses && filter.statuses.length > 0) {
		if (!filter.statuses.some((s) => s === item.status)) return false;
	}
	if (typeof filter.isStaple === "boolean") {
		if (item.isStaple !== filter.isStaple) return false;
	}
	if (typeof filter.expiringWithinDays === "number") {
		// Out-of-stock or undated items are excluded from expiring filters.
		if (item.status === "out" || item.daysUntilExpiry === null) return false;
		if (item.daysUntilExpiry > filter.expiringWithinDays) return false;
	}
	return true;
}
