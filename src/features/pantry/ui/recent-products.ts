const STORAGE_KEY_PREFIX = "smart-pantry:recent-products:";
const MAX_RECENT = 8;

export function readRecentProductIds(householdId: string): string[] {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(
			`${STORAGE_KEY_PREFIX}${householdId}`,
		);
		if (!raw) return [];
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((item): item is string => typeof item === "string");
	} catch {
		return [];
	}
}

export function pushRecentProductId(
	householdId: string,
	productId: string,
): string[] {
	const current = readRecentProductIds(householdId);
	const next = [productId, ...current.filter((id) => id !== productId)].slice(
		0,
		MAX_RECENT,
	);
	if (typeof window !== "undefined") {
		try {
			window.localStorage.setItem(
				`${STORAGE_KEY_PREFIX}${householdId}`,
				JSON.stringify(next),
			);
		} catch {
			// Ignore quota / privacy mode failures.
		}
	}
	return next;
}
