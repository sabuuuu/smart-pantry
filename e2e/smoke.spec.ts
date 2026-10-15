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

	for (const name of ["Log in", "Continue with Google"]) {
		const box = await page
			.getByRole("button", { name, exact: true })
			.boundingBox();
		expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
	}
});

// A server module that leaks into the browser bundle still builds and still
// server-renders, so the page looks fine and no button works. The postgres
// driver did exactly that (`Buffer is not defined`) and took the site down.
for (const path of ["/", "/login"]) {
	test(`${path} hydrates without a browser error`, async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		await page.goto(path);
		await page.waitForLoadState("networkidle");
		expect(errors).toEqual([]);
	});
}
