import { describe, expect, it } from "vitest";
import {
	computeExpiresAt,
	computeOpenedExpiresAt,
	getDaysUntilExpiry,
	getExpiryCategory,
	isExpired,
	isExpiringSoon,
} from "./expiry-service";

describe("computeExpiresAt", () => {
	const refDate = "2026-09-18";

	it("respects user override above any calculation", () => {
		const result = computeExpiresAt({
			shelfLife: { shelfLifePantry: 365, shelfLifeFridge: 14 },
			location: "fridge",
			overrideExpiresAt: "2026-09-25",
			referenceDate: refDate,
		});

		expect(result).toBe("2026-09-25");
	});

	it("computes fridge shelf life correctly", () => {
		const result = computeExpiresAt({
			shelfLife: { shelfLifeFridge: 10, shelfLifePantry: 30 },
			location: "fridge",
			referenceDate: refDate,
		});

		expect(result).toBe("2026-09-28");
	});

	it("computes freezer shelf life correctly", () => {
		const result = computeExpiresAt({
			shelfLife: { shelfLifeFreezer: 90 },
			location: "freezer",
			referenceDate: refDate,
		});

		expect(result).toBe("2026-12-17");
	});

	it("falls back to pantry shelf life when location shelf life is null", () => {
		const result = computeExpiresAt({
			shelfLife: { shelfLifePantry: 60 },
			location: "fridge",
			referenceDate: refDate,
		});

		expect(result).toBe("2026-11-17");
	});

	it("calculates opened shelf life from openedAt", () => {
		const result = computeExpiresAt({
			shelfLife: { shelfLifePantry: 365, shelfLifeOpened: 5 },
			location: "pantry",
			openedAt: "2026-09-20",
			referenceDate: refDate,
		});

		// 2026-09-20 + 5 days = 2026-09-25
		expect(result).toBe("2026-09-25");
	});

	it("caps opened expiry so it never outlives sealed expiry", () => {
		const result = computeExpiresAt({
			shelfLife: { shelfLifeFridge: 7, shelfLifeOpened: 14 },
			location: "fridge",
			openedAt: "2026-09-18",
			referenceDate: refDate,
		});

		// Sealed: 2026-09-18 + 7 days = 2026-09-25
		// Opened: 2026-09-18 + 14 days = 2026-10-02
		// Cap applies: 2026-09-25
		expect(result).toBe("2026-09-25");
	});

	it("returns null when product has no shelf-life defaults", () => {
		const result = computeExpiresAt({
			shelfLife: {},
			location: "pantry",
			referenceDate: refDate,
		});

		expect(result).toBeNull();
	});
});

describe("getDaysUntilExpiry & status checks", () => {
	const today = "2026-09-18";

	it("calculates positive days for future expiry", () => {
		expect(getDaysUntilExpiry("2026-09-21", today)).toBe(3);
		expect(getDaysUntilExpiry("2026-09-18", today)).toBe(0);
	});

	it("calculates negative days for expired items", () => {
		expect(getDaysUntilExpiry("2026-09-17", today)).toBe(-1);
	});

	it("correctly flags expired status", () => {
		expect(isExpired("2026-09-17", today)).toBe(true);
		expect(isExpired("2026-09-18", today)).toBe(false);
		expect(isExpired("2026-09-19", today)).toBe(false);
		expect(isExpired(null, today)).toBe(false);
	});

	it("correctly flags expiring soon status", () => {
		expect(isExpiringSoon("2026-09-17", 3, today)).toBe(false); // already expired
		expect(isExpiringSoon("2026-09-18", 3, today)).toBe(true); // today
		expect(isExpiringSoon("2026-09-21", 3, today)).toBe(true); // in 3 days
		expect(isExpiringSoon("2026-09-22", 3, today)).toBe(false); // in 4 days
		expect(isExpiringSoon(null, 3, today)).toBe(false);
	});

	it("categorizes expiry into urgency buckets", () => {
		expect(getExpiryCategory("2026-09-16", today)).toBe("expired");
		expect(getExpiryCategory("2026-09-17", today)).toBe("expired");
		expect(getExpiryCategory("2026-09-18", today)).toBe("today");
		expect(getExpiryCategory("2026-09-19", today)).toBe("urgent");
		expect(getExpiryCategory("2026-09-21", today)).toBe("urgent");
		expect(getExpiryCategory("2026-09-22", today)).toBe("upcoming");
		expect(getExpiryCategory("2026-09-25", today)).toBe("upcoming");
		expect(getExpiryCategory("2026-09-26", today)).toBe("fresh");
		expect(getExpiryCategory(null, today)).toBe("unknown");
	});
});

describe("computeOpenedExpiresAt", () => {
	it("keeps the existing date when the product has no opened shelf life", () => {
		// Regression: this used to return existingExpiry + locationShelfLife.
		expect(
			computeOpenedExpiresAt({
				shelfLifeOpened: null,
				openedAt: "2026-09-21",
				currentExpiresAt: "2026-10-01",
			}),
		).toBe("2026-10-01");
	});

	it("never wipes a user-entered date", () => {
		expect(
			computeOpenedExpiresAt({
				shelfLifeOpened: undefined,
				openedAt: "2026-09-21",
				currentExpiresAt: "2026-12-24",
			}),
		).toBe("2026-12-24");
	});

	it("shortens to the opened date when that is sooner", () => {
		expect(
			computeOpenedExpiresAt({
				shelfLifeOpened: 3,
				openedAt: "2026-09-21",
				currentExpiresAt: "2026-10-01",
			}),
		).toBe("2026-09-24");
	});

	it("never extends past the sealed date", () => {
		expect(
			computeOpenedExpiresAt({
				shelfLifeOpened: 90,
				openedAt: "2026-09-21",
				currentExpiresAt: "2026-10-01",
			}),
		).toBe("2026-10-01");
	});

	it("uses the opened date when there was none", () => {
		expect(
			computeOpenedExpiresAt({
				shelfLifeOpened: 5,
				openedAt: "2026-09-21",
				currentExpiresAt: null,
			}),
		).toBe("2026-09-26");
	});
});
