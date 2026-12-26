export type UnitDimension = "mass" | "volume" | "count";

export type CanonicalUnit = "g" | "kg" | "ml" | "cl" | "l" | "pcs";

export const UNIT_OPTIONS: readonly CanonicalUnit[] = [
	"g",
	"kg",
	"ml",
	"cl",
	"l",
	"pcs",
];

type UnitDef = {
	dimension: UnitDimension;
	/** Factor to convert 1 unit into the dimension's base (g, ml, pcs). */
	toBase: number;
	display: string;
};

const BASE_UNITS: Record<UnitDimension, { unit: string; factor: number }> = {
	mass: { unit: "g", factor: 1 },
	volume: { unit: "ml", factor: 1 },
	count: { unit: "pcs", factor: 1 },
};

const UNIT_DEFS: Record<string, UnitDef> = {
	// Mass (base: g)
	mg: { dimension: "mass", toBase: 0.001, display: "mg" },
	g: { dimension: "mass", toBase: 1, display: "g" },
	gr: { dimension: "mass", toBase: 1, display: "g" },
	gram: { dimension: "mass", toBase: 1, display: "g" },
	grams: { dimension: "mass", toBase: 1, display: "g" },
	gramme: { dimension: "mass", toBase: 1, display: "g" },
	grammes: { dimension: "mass", toBase: 1, display: "g" },
	kg: { dimension: "mass", toBase: 1000, display: "kg" },
	kilogram: { dimension: "mass", toBase: 1000, display: "kg" },
	kilograms: { dimension: "mass", toBase: 1000, display: "kg" },
	kilo: { dimension: "mass", toBase: 1000, display: "kg" },
	oz: { dimension: "mass", toBase: 28.3495, display: "oz" },
	lb: { dimension: "mass", toBase: 453.592, display: "lb" },
	lbs: { dimension: "mass", toBase: 453.592, display: "lb" },

	// Volume (base: ml)
	ml: { dimension: "volume", toBase: 1, display: "ml" },
	milliliter: { dimension: "volume", toBase: 1, display: "ml" },
	milliliters: { dimension: "volume", toBase: 1, display: "ml" },
	millilitre: { dimension: "volume", toBase: 1, display: "ml" },
	millilitres: { dimension: "volume", toBase: 1, display: "ml" },
	cl: { dimension: "volume", toBase: 10, display: "cl" },
	dl: { dimension: "volume", toBase: 100, display: "dl" },
	l: { dimension: "volume", toBase: 1000, display: "L" },
	liter: { dimension: "volume", toBase: 1000, display: "L" },
	liters: { dimension: "volume", toBase: 1000, display: "L" },
	litre: { dimension: "volume", toBase: 1000, display: "L" },
	litres: { dimension: "volume", toBase: 1000, display: "L" },
	tsp: { dimension: "volume", toBase: 5, display: "tsp" },
	cac: { dimension: "volume", toBase: 5, display: "c.à.c" },
	tbsp: { dimension: "volume", toBase: 15, display: "tbsp" },
	cas: { dimension: "volume", toBase: 15, display: "c.à.s" },
	cup: { dimension: "volume", toBase: 240, display: "cup" },
	cups: { dimension: "volume", toBase: 240, display: "cup" },
	tasse: { dimension: "volume", toBase: 240, display: "tasse" },
	tasses: { dimension: "volume", toBase: 240, display: "tasse" },

	// Count (base: pcs)
	pc: { dimension: "count", toBase: 1, display: "pcs" },
	pcs: { dimension: "count", toBase: 1, display: "pcs" },
	piece: { dimension: "count", toBase: 1, display: "pcs" },
	pieces: { dimension: "count", toBase: 1, display: "pcs" },
	pièce: { dimension: "count", toBase: 1, display: "pcs" },
	pièces: { dimension: "count", toBase: 1, display: "pcs" },
	unit: { dimension: "count", toBase: 1, display: "pcs" },
	units: { dimension: "count", toBase: 1, display: "pcs" },
	unité: { dimension: "count", toBase: 1, display: "pcs" },
	unités: { dimension: "count", toBase: 1, display: "pcs" },
	clove: { dimension: "count", toBase: 1, display: "clove" },
	cloves: { dimension: "count", toBase: 1, display: "clove" },
	gousse: { dimension: "count", toBase: 1, display: "gousse" },
	gousses: { dimension: "count", toBase: 1, display: "gousse" },
};

function cleanUnitKey(unit: string): string {
	return unit.trim().toLowerCase().replace(/\./g, "").replace(/\s+/g, "");
}

export function getUnitDefinition(
	unit: string | null | undefined,
): UnitDef | null {
	if (!unit) return null;
	return UNIT_DEFS[cleanUnitKey(unit)] ?? null;
}

/** Parses a numeric quantity string (accepts comma decimals like `1,5`). */
export function parseQuantity(
	value: string | number | null | undefined,
): number | null {
	if (typeof value === "number") {
		return Number.isFinite(value) && value >= 0 ? value : null;
	}
	if (!value) return null;
	const normalized = value.trim().replace(",", ".");
	if (!normalized) return null;
	const parsed = Number.parseFloat(normalized);
	return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

/**
 * Converts `amount` from `fromUnit` to `toUnit` when both belong to the same
 * dimension (mass, volume, or count). Returns `null` when incompatible.
 */
export function convertQuantity(
	amount: number,
	fromUnit: string | null | undefined,
	toUnit: string | null | undefined,
): number | null {
	const from = getUnitDefinition(fromUnit);
	const to = getUnitDefinition(toUnit);
	if (!from || !to || from.dimension !== to.dimension) return null;
	const base = amount * from.toBase;
	return base / to.toBase;
}

function roundQuantity(value: number): number {
	return Math.round(value * 100) / 100;
}

/** Formats a quantity and optional unit cleanly (e.g. `1.5 L`, `250 g`). */
export function formatQuantity(
	quantity: string | number | null | undefined,
	unit: string | null | undefined,
): string | null {
	const parsed = parseQuantity(quantity);
	if (parsed === null) return null;
	const formatted = String(roundQuantity(parsed));
	const trimmedUnit = unit?.trim();
	if (!trimmedUnit) return formatted;
	const def = getUnitDefinition(trimmedUnit);
	return `${formatted} ${def?.display ?? trimmedUnit}`;
}

export type QuantityComparison =
	| { status: "enough" }
	| { status: "short"; shortBy: number; unit: string }
	| { status: "unknown" };

/**
 * Compares pantry stock quantity against a recipe ingredient's required
 * quantity across compatible units. Returns `unknown` when either side lacks a
 * quantity or units belong to different dimensions (D5: status still wins).
 */
export function compareQuantities(params: {
	haveQuantity: string | number | null | undefined;
	haveUnit: string | null | undefined;
	needQuantity: string | number | null | undefined;
	needUnit: string | null | undefined;
}): QuantityComparison {
	const have = parseQuantity(params.haveQuantity);
	const need = parseQuantity(params.needQuantity);
	if (have === null || need === null) return { status: "unknown" };

	const fromDef = getUnitDefinition(params.haveUnit);
	const toDef = getUnitDefinition(params.needUnit);
	if (!fromDef || !toDef) {
		// Allow unitless comparison only when neither specifies a unit.
		if (!params.haveUnit?.trim() && !params.needUnit?.trim()) {
			if (have >= need) return { status: "enough" };
			return { status: "short", shortBy: roundQuantity(need - have), unit: "" };
		}
		return { status: "unknown" };
	}

	if (fromDef.dimension !== toDef.dimension) return { status: "unknown" };

	const haveInNeed = convertQuantity(have, params.haveUnit, params.needUnit);
	if (haveInNeed === null) return { status: "unknown" };

	if (haveInNeed + 1e-6 >= need) return { status: "enough" };
	const rawShort = need - haveInNeed;
	const base = BASE_UNITS[toDef.dimension];
	if (toDef.display === base.unit || rawShort >= 1) {
		return {
			status: "short",
			shortBy: roundQuantity(rawShort),
			unit: toDef.display,
		};
	}
	return {
		status: "short",
		shortBy: roundQuantity(rawShort * toDef.toBase),
		unit: base.unit,
	};
}

export type SubtractResult = {
	remaining: number;
	remainingText: string;
	unit: string | null;
};

/**
 * Subtracts a recipe ingredient's required quantity from pantry stock across
 * compatible units, clamped at 0. Returns `null` when either quantity is missing
 * or units belong to different dimensions.
 */
export function subtractQuantities(params: {
	haveQuantity: string | number | null | undefined;
	haveUnit: string | null | undefined;
	needQuantity: string | number | null | undefined;
	needUnit: string | null | undefined;
}): SubtractResult | null {
	const have = parseQuantity(params.haveQuantity);
	const need = parseQuantity(params.needQuantity);
	if (have === null || need === null) return null;

	const haveTrimmedUnit = params.haveUnit?.trim() || null;
	const needTrimmedUnit = params.needUnit?.trim() || null;

	if (!haveTrimmedUnit && !needTrimmedUnit) {
		const remaining = Math.max(0, roundQuantity(have - need));
		return { remaining, remainingText: String(remaining), unit: null };
	}

	const needInHave = convertQuantity(need, needTrimmedUnit, haveTrimmedUnit);
	if (needInHave === null) return null;

	const remaining = Math.max(0, roundQuantity(have - needInHave));
	return {
		remaining,
		remainingText: String(remaining),
		unit: haveTrimmedUnit,
	};
}
