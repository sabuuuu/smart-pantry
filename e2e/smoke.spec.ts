import { expect, test } from "@playwright/test";

test("signed-out visitors get the landing page, with theme tokens applied", async ({
	page,
}) => {
	await page.goto("/");

	await expect(
		page.getByRole("heading", { name: /Can I cook this tonight/i, level: 1 }),
	).toBeVisible();

	// The @theme block is wired, not a browser default.
	const background = await page
		.locator("body")
		.evaluate((el) => getComputedStyle(el).backgroundColor);
	expect(background).not.toBe("rgba(0, 0, 0, 0)");
});

test("the theme toggle survives a reload", async ({ page }) => {
	await page.goto("/");
	// The button is in the SSR markup before React attaches its handler; without
	// this the click lands on inert HTML and silently does nothing.
	await page.waitForLoadState("networkidle");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

	await page.getByRole("button", { name: /switch to dark/i }).click();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

	// The pre-paint script must re-apply it, or dark users get an oat flash.
	await page.reload();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("primary actions meet the 48px tap-target floor", async ({ page }) => {
	await page.goto("/login");

	for (const name of ["Email me a link", "Continue with Google"]) {
		const box = await page.getByRole("button", { name }).boundingBox();
		expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
	}
});
