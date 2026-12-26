import type { StockStatus } from "~/db/schema/pantry.ts";
import type { StorageLocation } from "~/db/schema/products.ts";
import type { PantryItemDetail } from "../types";

export type PantryStatusFilter = "all" | StockStatus | "expiring";
export type PantryLocationFilter = "all" | StorageLocation;
export type PantrySortBy = "name" | "expiry" | "status";

export type PantryFilterOptions = {
	query: string;
	location: PantryLocationFilter;
	status: PantryStatusFilter;
	sortBy: PantrySortBy;
};

const STATUS_RANK: Record<StockStatus, number> = {
	out: 0,
	low: 1,
	in_stock: 2,
};

function normalizeText(value: string): string {
	return value
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase()
		.trim();
}

export function hasActivePantryFilter(options: PantryFilterOptions): boolean {
	return (
		options.query.trim().length > 0 ||
		options.location !== "all" ||
		options.status !== "all" ||
		options.sortBy !== "name"
	);
}

/**
 * Pure client-side filter and sort for pantry lists so searching, narrowing by
 * location/status, and sorting by expiry all stay instant and work offline.
 */
export function filterAndSortPantry(
	items: PantryItemDetail[],
	options: PantryFilterOptions,
): PantryItemDetail[] {
	const needle = normalizeText(options.query);

	const filtered = items.filter((item) => {
		if (options.location !== "all" && item.location !== options.location) {
			return false;
		}
		if (options.status === "expiring") {
			if (!item.isExpired && !item.isExpiringSoon) return false;
		} else if (options.status !== "all" && item.status !== options.status) {
			return false;
		}
		if (needle.length > 0) {
			const haystack = normalizeText(
				[item.productName, item.productBrand ?? "", ...item.collections].join(
					" ",
				),
			);
			if (!haystack.includes(needle)) return false;
		}
		return true;
	});

	return [...filtered].sort((a, b) => {
		if (options.sortBy === "expiry") {
			const aDays = a.daysUntilExpiry ?? Number.POSITIVE_INFINITY;
			const bDays = b.daysUntilExpiry ?? Number.POSITIVE_INFINITY;
			if (aDays !== bDays) return aDays - bDays;
		} else if (options.sortBy === "status") {
			const rankDiff = STATUS_RANK[a.status] - STATUS_RANK[b.status];
			if (rankDiff !== 0) return rankDiff;
		}
		return a.productName.localeCompare(b.productName);
	});
}
