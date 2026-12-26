import { describe, expect, it } from "vitest";
import {
	compareQuantities,
	convertQuantity,
	formatQuantity,
	parseQuantity,
	subtractQuantities,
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

describe("subtractQuantities", () => {
	it("subtracts across compatible units and clamps at 0", () => {
		expect(
			subtractQuantities({
				haveQuantity: "1",
				haveUnit: "kg",
				needQuantity: "250",
				needUnit: "g",
			}),
		).toEqual({ remaining: 0.75, remainingText: "0.75", unit: "kg" });

		expect(
			subtractQuantities({
				haveQuantity: "150",
				haveUnit: "g",
				needQuantity: "300",
				needUnit: "g",
			}),
		).toEqual({ remaining: 0, remainingText: "0", unit: "g" });
	});

	it("returns null when quantities are missing or dimensions differ", () => {
		expect(
			subtractQuantities({
				haveQuantity: null,
				haveUnit: "g",
				needQuantity: "200",
				needUnit: "g",
			}),
		).toBeNull();

		expect(
			subtractQuantities({
				haveQuantity: "2",
				haveUnit: "pcs",
				needQuantity: "100",
				needUnit: "g",
			}),
		).toBeNull();
	});

	it("subtracts unitless quantities when both omit units", () => {
		expect(
			subtractQuantities({
				haveQuantity: "5",
				haveUnit: null,
				needQuantity: "2",
				needUnit: null,
			}),
		).toEqual({ remaining: 3, remainingText: "3", unit: null });
	});
});
