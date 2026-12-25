import { describe, expect, it } from "vitest";
import { computeWasteRate, getWindowStartDate } from "./waste-service";

describe("computeWasteRate", () => {
	it("returns 0 when nothing has been finished or wasted", () => {
		expect(computeWasteRate(0, 0)).toBe(0);
	});

	it("returns 100 when every outcome was wasted", () => {
		expect(computeWasteRate(0, 4)).toBe(100);
	});

	it("returns 0 when everything was finished without waste", () => {
		expect(computeWasteRate(8, 0)).toBe(0);
	});

	it("rounds percentage to the nearest whole number", () => {
		expect(computeWasteRate(2, 1)).toBe(33);
		expect(computeWasteRate(1, 2)).toBe(67);
		expect(computeWasteRate(3, 1)).toBe(25);
	});

	it("clamps negative inputs safely to 0", () => {
		expect(computeWasteRate(-3, -1)).toBe(0);
		expect(computeWasteRate(-2, 5)).toBe(100);
	});
});

describe("getWindowStartDate", () => {
	it("subtracts the requested number of days from now", () => {
		const now = new Date("2026-12-25T12:00:00Z");
		expect(getWindowStartDate(7, now).toISOString()).toBe(
			"2026-12-18T12:00:00.000Z",
		);
		expect(getWindowStartDate(30, now).toISOString()).toBe(
			"2026-11-25T12:00:00.000Z",
		);
	});
});
