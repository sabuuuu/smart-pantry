import { describe, expect, it } from "vitest";
import { getWeekDates } from "./week-dates";

describe("getWeekDates", () => {
	it("returns 7 consecutive ISO dates starting at the given date", () => {
		const dates = getWeekDates(new Date(2026, 11, 28));
		expect(dates).toEqual([
			"2026-12-28",
			"2026-12-29",
			"2026-12-30",
			"2026-12-31",
			"2027-01-01",
			"2027-01-02",
			"2027-01-03",
		]);
	});
});
