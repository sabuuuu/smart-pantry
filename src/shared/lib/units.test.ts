import { describe, expect, it } from "vitest";
import {
	compareQuantities,
	convertQuantity,
	formatQuantity,
	parseQuantity,
} from "./units";

describe("parseQuantity", () => {
	it("parses dot and comma decimals and rejects negatives or empty values", () => {
		expect(parseQuantity("2.5")).toBe(2.5);
		expect(parseQuantity("1,5")).toBe(1.5);
		expect(parseQuantity("")).toBeNull();
		expect(parseQuantity(null)).toBeNull();
		expect(parseQuantity("-2")).toBeNull();
	});
});

describe("convertQuantity", () => {
	it("converts within mass, volume, and count dimensions", () => {
		expect(convertQuantity(1, "kg", "g")).toBe(1000);
		expect(convertQuantity(250, "ml", "l")).toBe(0.25);
		expect(convertQuantity(2, "cl", "ml")).toBe(20);
		expect(convertQuantity(3, "gousses", "clove")).toBe(3);
	});

	it("returns null across incompatible dimensions", () => {
		expect(convertQuantity(200, "g", "ml")).toBeNull();
		expect(convertQuantity(1, "kg", "pcs")).toBeNull();
	});
});

describe("formatQuantity", () => {
	it("formats numbers with normalized unit display labels", () => {
		expect(formatQuantity("500.00", "grammes")).toBe("500 g");
		expect(formatQuantity("1.50", "l")).toBe("1.5 L");
		expect(formatQuantity("2", null)).toBe("2");
		expect(formatQuantity(null, "g")).toBeNull();
	});
});

describe("compareQuantities", () => {
	it("detects enough across compatible units (1 L vs 250 ml)", () => {
		expect(
			compareQuantities({
				haveQuantity: "1",
				haveUnit: "l",
				needQuantity: "250",
				needUnit: "ml",
			}),
		).toEqual({ status: "enough" });
	});

	it("computes shortage in recipe unit or base unit when fractional", () => {
		expect(
			compareQuantities({
				haveQuantity: "150",
				haveUnit: "g",
				needQuantity: "500",
				needUnit: "g",
			}),
		).toEqual({ status: "short", shortBy: 350, unit: "g" });

		expect(
			compareQuantities({
				haveQuantity: "250",
				haveUnit: "g",
				needQuantity: "1",
				needUnit: "kg",
			}),
		).toEqual({ status: "short", shortBy: 750, unit: "g" });
	});

	it("returns unknown when quantities are absent or dimensions differ", () => {
		expect(
			compareQuantities({
				haveQuantity: null,
				haveUnit: "g",
				needQuantity: "200",
				needUnit: "g",
			}),
		).toEqual({ status: "unknown" });

		expect(
			compareQuantities({
				haveQuantity: "2",
				haveUnit: "pcs",
				needQuantity: "200",
				needUnit: "g",
			}),
		).toEqual({ status: "unknown" });
	});
});
