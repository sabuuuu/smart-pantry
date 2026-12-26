import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

for (const path of ["/", "/login"]) {
	test(`${path} has no horizontal overflow on 390px mobile`, async ({
		page,
	}) => {
		await page.goto(path);
		await page.waitForLoadState("networkidle");

		const overflow = await page.evaluate(() => ({
			scrollWidth: document.documentElement.scrollWidth,
			clientWidth: document.documentElement.clientWidth,
		}));
		expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
	});
}

test("mobile header controls stay inside the viewport", async ({ page }) => {
	await page.goto("/");
	await page.waitForLoadState("networkidle");

	const header = page.locator("header").first();
	const headerBox = await header.boundingBox();
	expect(headerBox).not.toBeNull();
	expect((headerBox?.x ?? 0) + (headerBox?.width ?? 0)).toBeLessThanOrEqual(
		390,
	);
});

test("locale toggle switches language on mobile and survives reload", async ({
	page,
}) => {
	await page.goto("/");
	await page.waitForLoadState("networkidle");

	const toggle = page.getByRole("button", { name: /français|french/i });
	await toggle.click();
	await expect(page.locator("html")).toHaveAttribute("lang", "fr");

	await page.reload();
	await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

test("PWA web manifest exposes 192, 512, and maskable icons", async ({
	request,
}) => {
	const response = await request.get("/manifest.webmanifest");
	expect(response.ok()).toBe(true);
	const manifest = (await response.json()) as {
		icons?: Array<{ sizes?: string; purpose?: string }>;
	};
	const icons = manifest.icons ?? [];
	expect(icons.some((icon) => icon.sizes === "192x192")).toBe(true);
	expect(icons.some((icon) => icon.sizes === "512x512")).toBe(true);
	expect(icons.some((icon) => (icon.purpose ?? "").includes("maskable"))).toBe(
		true,
	);
});
