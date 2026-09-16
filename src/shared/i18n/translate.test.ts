import { describe, expect, it, vi } from "vitest";
import { en } from "./messages/en";
import { translate } from "./translate";
import { plural } from "./types";

describe("translate", () => {
	it("resolves a nested key", () => {
		expect(translate(en, "status.expired")).toBe("Expired");
	});

	it("interpolates named placeholders", () => {
		const tree = { greeting: "Hello {name}" };
		expect(translate(tree, "greeting", { name: "Sabrina" })).toBe(
			"Hello Sabrina",
		);
	});

	it("leaves an unmatched placeholder untouched", () => {
		const tree = { greeting: "Hello {name}" };
		expect(translate(tree, "greeting", { other: "x" })).toBe("Hello {name}");
	});

	it("selects the plural form for the locale", () => {
		expect(translate(en, "recipe.missing", { count: 1 })).toBe(
			"Missing 1 item",
		);
		expect(translate(en, "recipe.missing", { count: 4 })).toBe(
			"Missing 4 items",
		);
		expect(translate(en, "recipe.missing", { count: 0 })).toBe(
			"Missing 0 items",
		);
	});

	it("falls back to the 'other' form when count is absent", () => {
		expect(translate(en, "recipe.missing")).toBe("Missing {count} items");
	});

	it("honours locale-specific plural rules", () => {
		const tree = {
			items: plural({ one: "{count} article", other: "{count} articles" }),
		};
		// French treats 0 and 1 as singular, English does not.
		expect(translate(tree, "items", { count: 0 }, "fr")).toBe("0 article");
		expect(translate(tree, "items", { count: 0 }, "en")).toBe("0 articles");
	});

	it("returns the key and warns when the message is missing", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		expect(translate(en, "status.nope")).toBe("status.nope");
		expect(warn).toHaveBeenCalledOnce();
		warn.mockRestore();
	});

	it("returns the key for a path that stops on a group", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		expect(translate(en, "status")).toBe("status");
		warn.mockRestore();
	});
});
