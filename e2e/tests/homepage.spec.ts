
import { test, expect } from "@playwright/test";

test.describe("Homepage discovery", () => {
  test("loads the homepage and displays at least one product", async ({ page }) => {
    const response = await page.goto("/", { waitUntil: "domcontentloaded" });

    expect(response, "Homepage navigation should return a response").not.toBeNull();
    expect(response!.status()).toBeLessThan(400);
    await expect(page).toHaveTitle(/Product Hunt/i);

    const productLink = page.locator('a[href*="/products/"]').first();
    await expect(productLink, "At least one product should be discoverable").toBeVisible();
  });
});
