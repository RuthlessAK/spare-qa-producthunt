
import { test, expect } from "@playwright/test";

test.describe("Product detail", () => {
  test("opens a product from the homepage and renders its title", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const firstProduct = page.locator('a[href*="/products/"]').first();
    await expect(firstProduct, "Homepage should contain a product link").toBeVisible();

    await firstProduct.click();

    await expect(page).toHaveURL(/\/products\//);

    const title = page.locator("main h1, h1").first();
    await expect(title, "Product detail should render a heading").toBeVisible();
    await expect(title).not.toBeEmpty();
  });

  test("a discovered product URL can be opened directly", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const firstProduct = page.locator('a[href*="/products/"]').first();
    await expect(firstProduct).toBeVisible();

    const href = await firstProduct.getAttribute("href");
    expect(href, "Product link should have an href").toBeTruthy();

    const response = await page.goto(href!, { waitUntil: "domcontentloaded" });

    expect(response, "Direct product navigation should return a response").not.toBeNull();
    expect(response!.status()).toBeLessThan(400);

    await expect(page).toHaveURL(/\/products\//);
    await expect(page.locator("h1").first()).toBeVisible();
  });
});
