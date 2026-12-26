/** Formats a UTC date as YYYY-MM-DD to avoid local timezone drift. */
export function toIsoDay(date: Date): string {
	const y = date.getUTCFullYear();
	const m = String(date.getUTCMonth() + 1).padStart(2, "0");
	const d = String(date.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

/** Returns 7 consecutive YYYY-MM-DD strings starting at `startDate` (inclusive). */
export function getWeekDates(startDate: Date = new Date()): string[] {
	const base = Date.UTC(
		startDate.getFullYear(),
		startDate.getMonth(),
		startDate.getDate(),
	);
	return Array.from({ length: 7 }, (_, i) => {
		const day = new Date(base + i * 24 * 60 * 60 * 1000);
		return toIsoDay(day);
	});
}
