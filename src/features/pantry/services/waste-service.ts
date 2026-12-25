import type { Ctx } from "~/features/household";
import {
	findConsumptionCountsByEvent,
	findRecentWastedEvents,
	findTopWastedProducts,
	findWastedByCategory,
} from "../db/waste-queries";

export type WasteStats = {
	days: number;
	bought: number;
	opened: number;
	finished: number;
	wasted: number;
	wasteRatePercent: number;
	topWastedProducts: Array<{
		productId: string;
		productName: string;
		category: string | null;
		count: number;
	}>;
	wastedByCategory: Array<{
		category: string | null;
		count: number;
	}>;
	recentWasted: Array<{
		id: string;
		productId: string;
		productName: string;
		occurredAt: string;
	}>;
};

/**
 * Computes wasted / (finished + wasted) rounded to the nearest whole percent.
 * Returns 0 when nothing has been finished or wasted yet so the UI never
 * divides by zero or renders NaN.
 */
export function computeWasteRate(finished: number, wasted: number): number {
	const safeFinished = Math.max(0, finished);
	const safeWasted = Math.max(0, wasted);
	const total = safeFinished + safeWasted;
	if (total === 0) return 0;
	return Math.round((safeWasted / total) * 100);
}

/** Computes the inclusive start Date for a rolling `days` window. */
export function getWindowStartDate(days: number, now: Date = new Date()): Date {
	const safeDays = Math.max(1, Math.floor(days));
	return new Date(now.getTime() - safeDays * 24 * 60 * 60 * 1000);
}

/**
 * Aggregates household waste and consumption statistics over a rolling window.
 */
export async function getWasteStats(
	ctx: Ctx,
	days: number,
	now: Date = new Date(),
): Promise<WasteStats> {
	const since = getWindowStartDate(days, now);
	const [eventCounts, topWastedProducts, wastedByCategory, recentRows] =
		await Promise.all([
			findConsumptionCountsByEvent(ctx, since),
			findTopWastedProducts(ctx, since),
			findWastedByCategory(ctx, since),
			findRecentWastedEvents(ctx, since),
		]);

	const counts = {
		bought: 0,
		opened: 0,
		finished: 0,
		wasted: 0,
	};
	for (const row of eventCounts) {
		counts[row.event] = row.count;
	}

	return {
		days,
		...counts,
		wasteRatePercent: computeWasteRate(counts.finished, counts.wasted),
		topWastedProducts,
		wastedByCategory,
		recentWasted: recentRows.map((row) => ({
			id: row.id,
			productId: row.productId,
			productName: row.productName,
			occurredAt: row.occurredAt.toISOString(),
		})),
	};
}
