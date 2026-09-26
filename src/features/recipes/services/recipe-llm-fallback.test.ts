import { describe, expect, it } from "vitest";
import { cleanHtmlToText } from "./recipe-llm-fallback";

describe("cleanHtmlToText", () => {
	it("removes script, style, nav, and svg elements", () => {
		const html = `
			<html>
			<head><style>.hidden { display: none; }</style></head>
			<body>
				<nav>Menu links</nav>
				<h1>Pasta Recipe</h1>
				<script>console.log("ads");</script>
				<p>Boil water for 10 minutes.</p>
				<svg><path d="M0 0" /></svg>
			</body>
			</html>
		`;

		const text = cleanHtmlToText(html);
		expect(text).toContain("Pasta Recipe");
		expect(text).toContain("Boil water for 10 minutes.");
		expect(text).not.toContain("Menu links");
		expect(text).not.toContain("console.log");
		expect(text).not.toContain(".hidden");
	});

	it("decodes HTML entities and normalizes whitespace", () => {
		const html =
			"<p>P&acirc;tes &amp; sauce tomate&nbsp;&mdash; 4 personnes</p>";
		const text = cleanHtmlToText(html);
		expect(text).toContain("&");
		expect(text).not.toContain("&nbsp;");
	});
});
