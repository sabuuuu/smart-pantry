import { describe, expect, it } from "vitest";
import {
	computeIngredientVerdict,
	computeRecipeVerdict,
} from "./readiness-service";

describe("readiness verdict engine", () => {
	const TODAY = "2026-09-19";

	describe("staples (D6)", () => {
		it("treats staples with no pantry row as have", () => {
			const verdict = computeIngredientVerdict({
				productId: "prod-salt",
				isStaple: true,
				stock: null,
				today: TODAY,
			});
			expect(verdict).toBe("have");
		});

		it("treats staples explicitly marked out as missing", () => {
			const verdict = computeIngredientVerdict({
				productId: "prod-salt",
				isStaple: true,
				stock: {
					hasInStock: false,
					hasLow: false,
					hasOut: true,
				},
				today: TODAY,
			});
			expect(verdict).toBe("missing");
		});

		it("treats staples in stock as have", () => {
			const verdict = computeIngredientVerdict({
				productId: "prod-salt",
				isStaple: true,
				stock: {
					hasInStock: true,
					hasLow: false,
					hasOut: false,
				},
				today: TODAY,
			});
			expect(verdict).toBe("have");
		});
	});

	describe("unmapped ingredients", () => {
		it("yields unknown when productId is null, never missing", () => {
			const verdict = computeIngredientVerdict({
				productId: null,
				isStaple: false,
				stock: null,
				today: TODAY,
			});
			expect(verdict).toBe("unknown");
		});
	});

	describe("stock status and expiration", () => {
		it("yields missing when non-staple has no pantry item", () => {
			const verdict = computeIngredientVerdict({
				productId: "prod-chicken",
				isStaple: false,
				stock: null,
				today: TODAY,
			});
			expect(verdict).toBe("missing");
		});

		it("yields missing when all pantry items are out", () => {
			const verdict = computeIngredientVerdict({
				productId: "prod-milk",
				isStaple: false,
				stock: {
					hasInStock: false,
					hasLow: false,
					hasOut: true,
				},
				today: TODAY,
			});
			expect(verdict).toBe("missing");
		});

		it("yields low when item is low and not in_stock", () => {
			const verdict = computeIngredientVerdict({
				productId: "prod-flour",
				isStaple: false,
				stock: {
					hasInStock: false,
					hasLow: true,
					hasOut: false,
				},
				today: TODAY,
			});
			expect(verdict).toBe("low");
		});

		it("yields have when item is in_stock", () => {
			const verdict = computeIngredientVerdict({
				productId: "prod-pasta",
				isStaple: false,
				stock: {
					hasInStock: true,
					hasLow: false,
					hasOut: false,
				},
				today: TODAY,
			});
			expect(verdict).toBe("have");
		});

		it("yields expired when item expires before today", () => {
			const verdict = computeIngredientVerdict({
				productId: "prod-cream",
				isStaple: false,
				stock: {
					hasInStock: true,
					hasLow: false,
					hasOut: false,
					expiresAt: "2026-09-15",
				},
				today: TODAY,
			});
			expect(verdict).toBe("expired");
		});

		it("yields have when item expires today or in future", () => {
			const verdict = computeIngredientVerdict({
				productId: "prod-cream",
				isStaple: false,
				stock: {
					hasInStock: true,
					hasLow: false,
					hasOut: false,
					expiresAt: "2026-09-22",
				},
				today: TODAY,
			});
			expect(verdict).toBe("have");
		});
	});

	describe("recipe verdicts", () => {
		it("returns ready when 0 items missing", () => {
			expect(computeRecipeVerdict(0)).toBe("ready");
		});

		it("returns almost when 1 or 2 items missing", () => {
			expect(computeRecipeVerdict(1)).toBe("almost");
			expect(computeRecipeVerdict(2)).toBe("almost");
		});

		it("returns no when 3 or more items missing", () => {
			expect(computeRecipeVerdict(3)).toBe("no");
			expect(computeRecipeVerdict(5)).toBe("no");
		});
	});
});
