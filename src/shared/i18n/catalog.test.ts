import { describe, expect, it } from "vitest";
import { getCatalog } from "./catalog";
import { translate } from "./translate";
import { isPluralMessage, LOCALES, type MessageTree } from "./types";

function keyPaths(tree: MessageTree, prefix = ""): string[] {
	return Object.entries(tree).flatMap(([key, value]) => {
		const path = prefix ? `${prefix}.${key}` : key;
		if (typeof value === "string" || isPluralMessage(value)) return [path];
		return keyPaths(value, path);
	});
}

describe("catalogs", () => {
	const english = keyPaths(getCatalog("en")).sort();

	it("registers every declared locale", () => {
		for (const locale of LOCALES) {
			expect(getCatalog(locale)).toBeDefined();
		}
	});

	it.each(LOCALES)("%s has exactly the English key set", (locale) => {
		expect(keyPaths(getCatalog(locale)).sort()).toEqual(english);
	});

	it.each(LOCALES)("%s leaves no message empty", (locale) => {
		for (const key of keyPaths(getCatalog(locale))) {
			expect(translate(getCatalog(locale), key, { count: 1 }, locale)).not.toBe(
				"",
			);
		}
	});

	it("resolves the same key to different text per locale", () => {
		expect(translate(getCatalog("en"), "status.expired", undefined, "en")).toBe(
			"Expired",
		);
		expect(translate(getCatalog("fr"), "status.expired", undefined, "fr")).toBe(
			"Périmé",
		);
	});

	it("applies each locale's own plural rules", () => {
		// French treats 0 as singular, English does not.
		expect(
			translate(getCatalog("fr"), "recipe.missing", { count: 0 }, "fr"),
		).toBe("Il manque 0 article");
		expect(
			translate(getCatalog("en"), "recipe.missing", { count: 0 }, "en"),
		).toBe("Missing 0 items");
	});
});
