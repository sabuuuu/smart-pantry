import { describe, expect, it } from "vitest";
import {
	DEFAULT_NOTIFICATION_PREFERENCES,
	getLocalDate,
	isDigestDue,
	isQuietHours,
	parseTimeToMinutes,
	shouldSendExpiryAlert,
} from "./notification-preferences-service";

describe("parseTimeToMinutes", () => {
	it("parses valid time strings", () => {
		expect(parseTimeToMinutes("00:00")).toBe(0);
		expect(parseTimeToMinutes("07:30")).toBe(450);
		expect(parseTimeToMinutes("22:00")).toBe(1320);
		expect(parseTimeToMinutes("23:59")).toBe(1439);
	});
});

describe("isQuietHours", () => {
	it("returns false when quiet hours are disabled", () => {
		const prefs = {
			quietHoursEnabled: false,
			quietHoursStart: "22:00",
			quietHoursEnd: "07:00",
			timezone: "UTC",
		};

		// 23:00 UTC
		const midnight = new Date("2026-10-03T23:00:00Z");
		expect(isQuietHours(prefs, midnight)).toBe(false);
	});

	it("handles overnight quiet hours (e.g. 22:00 to 07:00)", () => {
		const prefs = {
			quietHoursEnabled: true,
			quietHoursStart: "22:00",
			quietHoursEnd: "07:00",
			timezone: "UTC",
		};

		// 21:59 UTC -> outside
		expect(isQuietHours(prefs, new Date("2026-10-03T21:59:00Z"))).toBe(false);

		// 22:00 UTC -> inside
		expect(isQuietHours(prefs, new Date("2026-10-03T22:00:00Z"))).toBe(true);

		// 23:30 UTC -> inside
		expect(isQuietHours(prefs, new Date("2026-10-03T23:30:00Z"))).toBe(true);

		// 03:00 UTC -> inside
		expect(isQuietHours(prefs, new Date("2026-10-03T03:00:00Z"))).toBe(true);

		// 06:59 UTC -> inside
		expect(isQuietHours(prefs, new Date("2026-10-03T06:59:00Z"))).toBe(true);

		// 07:00 UTC -> outside
		expect(isQuietHours(prefs, new Date("2026-10-03T07:00:00Z"))).toBe(false);

		// 14:00 UTC -> outside
		expect(isQuietHours(prefs, new Date("2026-10-03T14:00:00Z"))).toBe(false);
	});

	it("handles same-day quiet hours (e.g. 13:00 to 15:00)", () => {
		const prefs = {
			quietHoursEnabled: true,
			quietHoursStart: "13:00",
			quietHoursEnd: "15:00",
			timezone: "UTC",
		};

		// 12:59 UTC -> outside
		expect(isQuietHours(prefs, new Date("2026-10-03T12:59:00Z"))).toBe(false);

		// 13:00 UTC -> inside
		expect(isQuietHours(prefs, new Date("2026-10-03T13:00:00Z"))).toBe(true);

		// 14:15 UTC -> inside
		expect(isQuietHours(prefs, new Date("2026-10-03T14:15:00Z"))).toBe(true);

		// 15:00 UTC -> outside
		expect(isQuietHours(prefs, new Date("2026-10-03T15:00:00Z"))).toBe(false);
	});

	it("respects household timezone", () => {
		// New York is UTC-4 in October (EDT)
		const prefsNY = {
			quietHoursEnabled: true,
			quietHoursStart: "22:00",
			quietHoursEnd: "07:00",
			timezone: "America/New_York",
		};

		// 03:00 UTC is 23:00 EDT (in quiet hours)
		expect(isQuietHours(prefsNY, new Date("2026-10-03T03:00:00Z"))).toBe(true);

		// 15:00 UTC is 11:00 EDT (outside quiet hours)
		expect(isQuietHours(prefsNY, new Date("2026-10-03T15:00:00Z"))).toBe(false);
	});

	it("handles start equals end gracefully", () => {
		const prefs = {
			quietHoursEnabled: true,
			quietHoursStart: "08:00",
			quietHoursEnd: "08:00",
			timezone: "UTC",
		};
		expect(isQuietHours(prefs, new Date("2026-10-03T08:00:00Z"))).toBe(false);
	});
});

describe("isDigestDue", () => {
	const paris = {
		digestEnabled: true,
		digestTime: "08:00",
		timezone: "Europe/Paris",
		lastDigestSentOn: null,
	};

	it("waits for the chosen time in the household's zone, not UTC", () => {
		// 07:00 UTC is 09:00 in Paris (CEST) — due. 05:00 UTC is 07:00 — not yet.
		expect(isDigestDue(paris, new Date("2026-10-03T05:00:00Z"))).toBe(false);
		expect(isDigestDue(paris, new Date("2026-10-03T06:00:00Z"))).toBe(true);
	});

	it("still sends when the run at the chosen hour was missed", () => {
		expect(isDigestDue(paris, new Date("2026-10-03T13:00:00Z"))).toBe(true);
	});

	it("sends once per local day", () => {
		const sent = { ...paris, lastDigestSentOn: "2026-10-03" };
		expect(isDigestDue(sent, new Date("2026-10-03T09:00:00Z"))).toBe(false);
		// 22:30 UTC on the 3rd is already the 4th in Paris, but before 08:00.
		expect(isDigestDue(sent, new Date("2026-10-03T22:30:00Z"))).toBe(false);
		expect(isDigestDue(sent, new Date("2026-10-04T06:00:00Z"))).toBe(true);
	});

	it("ignores quiet hours, and respects the off switch", () => {
		const prefs = {
			...DEFAULT_NOTIFICATION_PREFERENCES,
			timezone: "UTC",
			digestTime: "06:00",
		};
		// The default quiet hours (22:00–07:00 UTC) cover 06:30; it sends anyway.
		expect(isDigestDue(prefs, new Date("2026-10-03T06:30:00Z"))).toBe(true);
		expect(
			isDigestDue(
				{ ...prefs, digestEnabled: false },
				new Date("2026-10-03T06:30:00Z"),
			),
		).toBe(false);
	});
});

describe("getLocalDate", () => {
	it("rolls over at local midnight", () => {
		expect(getLocalDate(new Date("2026-10-03T22:30:00Z"), "Europe/Paris")).toBe(
			"2026-10-04",
		);
		expect(getLocalDate(new Date("2026-10-03T22:30:00Z"), "UTC")).toBe(
			"2026-10-03",
		);
	});
});

describe("shouldSendExpiryAlert", () => {
	it("evaluates expiry alerts appropriately", () => {
		const prefs = {
			...DEFAULT_NOTIFICATION_PREFERENCES,
			expiryAlertsEnabled: true,
			quietHoursEnabled: true,
			quietHoursStart: "22:00",
			quietHoursEnd: "07:00",
			timezone: "UTC",
		};
		expect(shouldSendExpiryAlert(prefs, new Date("2026-10-03T23:00:00Z"))).toBe(
			false,
		);
		expect(shouldSendExpiryAlert(prefs, new Date("2026-10-03T12:00:00Z"))).toBe(
			true,
		);
	});
});
