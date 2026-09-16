import { expect, test } from "@playwright/test";

test("signed-out visitors land on sign in, with theme tokens applied", async ({
	page,
}) => {
	// `/` is a pure router: no session means login.
	await page.goto("/");
	await expect(page).toHaveURL(/\/login$/);

	await expect(
		page.getByRole("heading", { name: "Sign in", level: 1 }),
	).toBeVisible();

	// Phase 0 exit criterion: the page paints with `bg-surface`, i.e. the
	// @theme block is wired, not a browser default.
	const background = await page
		.locator("body")
		.evaluate((el) => getComputedStyle(el).backgroundColor);
	expect(background).not.toBe("rgba(0, 0, 0, 0)");
});

test("primary actions meet the 44px tap-target floor", async ({ page }) => {
	await page.goto("/login");

	for (const name of ["Email me a link", "Continue with Google"]) {
		const box = await page.getByRole("button", { name }).boundingBox();
		expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
	}
});
