import type { StorageLocation } from "~/db/schema/products.ts";

export type ShelfLifeConfig = {
	shelfLifePantry?: number | null;
	shelfLifeFridge?: number | null;
	shelfLifeFreezer?: number | null;
	shelfLifeOpened?: number | null;
};

export type ComputeExpiryInput = {
	shelfLife: ShelfLifeConfig;
	location: StorageLocation;
	openedAt?: string | Date | null;
	overrideExpiresAt?: string | Date | null;
	referenceDate?: string | Date;
};

/**
 * Parses an ISO date string (YYYY-MM-DD) or Date object safely at UTC midnight
 * to avoid local timezone date shifts.
 */
export function parseIsoDate(input: string | Date): Date {
	if (input instanceof Date) {
		return new Date(
			Date.UTC(input.getFullYear(), input.getMonth(), input.getDate()),
		);
	}

	const parts = input.trim().split("-").map(Number);
	if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
		return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
	}

	const parsed = new Date(input);
	return new Date(
		Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()),
	);
}

/** Formats a Date object to YYYY-MM-DD string. */
export function formatIsoDate(date: Date): string {
	const year = date.getUTCFullYear();
	const month = String(date.getUTCMonth() + 1).padStart(2, "0");
	const day = String(date.getUTCDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

/** Adds or subtracts days from a date. */
export function addDays(date: Date, days: number): Date {
	const result = new Date(date.getTime());
	result.setUTCDate(result.getUTCDate() + days);
	return result;
}

/**
 * Computes the item's expiration date from product shelf-life defaults
 * and storage location. Always respects explicit user override.
 */
export function computeExpiresAt(input: ComputeExpiryInput): string | null {
	// 1. User override always wins
	if (input.overrideExpiresAt) {
		return formatIsoDate(parseIsoDate(input.overrideExpiresAt));
	}

	const refDate = input.referenceDate
		? parseIsoDate(input.referenceDate)
		: parseIsoDate(new Date());

	// 2. Derive sealed shelf life based on location
	let locationDays: number | null = null;
	switch (input.location) {
		case "fridge":
			locationDays =
				input.shelfLife.shelfLifeFridge ??
				input.shelfLife.shelfLifePantry ??
				null;
			break;
		case "freezer":
			locationDays =
				input.shelfLife.shelfLifeFreezer ??
				input.shelfLife.shelfLifePantry ??
				null;
			break;
		default:
			locationDays = input.shelfLife.shelfLifePantry ?? null;
			break;
	}

	let sealedExpiry: Date | null = null;
	if (locationDays != null && locationDays > 0) {
		sealedExpiry = addDays(refDate, locationDays);
	}

	// 3. If item is opened, calculate opened expiry
	let openedExpiry: Date | null = null;
	if (input.openedAt && input.shelfLife.shelfLifeOpened != null) {
		const openedDate = parseIsoDate(input.openedAt);
		openedExpiry = addDays(openedDate, input.shelfLife.shelfLifeOpened);
	}

	// 4. Resolve final expiry
	if (sealedExpiry && openedExpiry) {
		// An opened product cannot outlive its sealed expiry
		const earliest =
			openedExpiry.getTime() < sealedExpiry.getTime()
				? openedExpiry
				: sealedExpiry;
		return formatIsoDate(earliest);
	}

	if (openedExpiry) {
		return formatIsoDate(openedExpiry);
	}

	if (sealedExpiry) {
		return formatIsoDate(sealedExpiry);
	}

	return null;
}

/**
 * Expiry for an item that has just been opened.
 *
 * Opening only ever shortens a date. `computeExpiresAt` is the wrong tool here:
 * its `referenceDate` is the base it *adds* shelf life to, so feeding it the
 * current expiry pushes the date further out instead of capping it.
 *
 * - no `shelfLifeOpened` -> keep the existing date untouched
 * - otherwise -> the earlier of (openedAt + shelfLifeOpened) and the existing date
 */
export function computeOpenedExpiresAt(input: {
	shelfLifeOpened?: number | null;
	openedAt: string | Date;
	currentExpiresAt?: string | null;
}): string | null {
	const current = input.currentExpiresAt ?? null;

	if (input.shelfLifeOpened == null || input.shelfLifeOpened <= 0) {
		return current;
	}

	const opened = addDays(parseIsoDate(input.openedAt), input.shelfLifeOpened);
	if (!current) return formatIsoDate(opened);

	const existing = parseIsoDate(current);
	return formatIsoDate(
		opened.getTime() < existing.getTime() ? opened : existing,
	);
}

/**
 * Calculates days remaining until expiration (negative means already expired).
 */
export function getDaysUntilExpiry(
	expiresAt: string | null | undefined,
	referenceDate?: string | Date,
): number | null {
	if (!expiresAt) return null;

	const target = parseIsoDate(expiresAt).getTime();
	const current = referenceDate
		? parseIsoDate(referenceDate).getTime()
		: parseIsoDate(new Date()).getTime();

	const diffMs = target - current;
	return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/** Returns true if the product is expired relative to reference date. */
export function isExpired(
	expiresAt: string | null | undefined,
	referenceDate?: string | Date,
): boolean {
	const days = getDaysUntilExpiry(expiresAt, referenceDate);
	return days != null && days < 0;
}

/** Returns true if the product expires within the given threshold (default 3 days). */
export function isExpiringSoon(
	expiresAt: string | null | undefined,
	withinDays = 3,
	referenceDate?: string | Date,
): boolean {
	const days = getDaysUntilExpiry(expiresAt, referenceDate);
	return days != null && days >= 0 && days <= withinDays;
}

export type ExpiryCategory =
	| "expired"
	| "today"
	| "urgent"
	| "upcoming"
	| "fresh"
	| "unknown";

/**
 * Categorizes the expiry date into discrete urgency buckets:
 * - expired (< 0 days)
 * - today (0 days)
 * - urgent (1 to 3 days)
 * - upcoming (4 to 7 days)
 * - fresh (> 7 days)
 * - unknown (no date)
 */
export function getExpiryCategory(
	expiresAt: string | null | undefined,
	referenceDate?: string | Date,
): ExpiryCategory {
	if (!expiresAt) return "unknown";
	const days = getDaysUntilExpiry(expiresAt, referenceDate);
	if (days == null) return "unknown";
	if (days < 0) return "expired";
	if (days === 0) return "today";
	if (days <= 3) return "urgent";
	if (days <= 7) return "upcoming";
	return "fresh";
}
