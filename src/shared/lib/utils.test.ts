import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
	it("merges class names correctly", () => {
		expect(cn("px-2 py-1", "bg-brand")).toBe("px-2 py-1 bg-brand");
		expect(cn("p-4", "p-2")).toBe("p-2");
	});
});
