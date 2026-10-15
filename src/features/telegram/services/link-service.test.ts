import { describe, expect, it } from "vitest";
import { parseStartCode } from "./link-service";

describe("parseStartCode", () => {
	it("reads the code from a deep-link /start", () => {
		expect(parseStartCode("/start Ab3_x-9")).toBe("Ab3_x-9");
		expect(parseStartCode("/start@pantry_bot Ab3")).toBe("Ab3");
	});

	it("rejects a bare /start, other commands, and malformed codes", () => {
		expect(parseStartCode("/start")).toBeNull();
		expect(parseStartCode("hello")).toBeNull();
		expect(parseStartCode("/start abc def")).toBeNull();
		expect(parseStartCode("/start abc;drop")).toBeNull();
		expect(parseStartCode(undefined)).toBeNull();
	});
});
