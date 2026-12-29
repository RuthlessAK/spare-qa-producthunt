
import { test, expect } from "@playwright/test";

test.describe("Search", () => {
  test("search results route displays relevant products", async ({ page }) => {
    const response = await page.goto("/search?q=notion", {
      waitUntil: "domcontentloaded",
    });

    expect(response, "Search navigation should return a response").not.toBeNull();
    expect(response!.status()).toBeLessThan(400);

    await expect(page).toHaveURL(/\/search\?.*q=notion/i);

    const notionResult = page.getByRole("button", { name: /notion/i }).first();
    await expect(notionResult, "Search should display a relevant product").toBeVisible();
  });

  test("homepage exposes a usable search input", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const searchInput = page.getByPlaceholder("Search").first();

    await expect(searchInput, "Homepage should expose a search input").toBeVisible();
    await expect(searchInput).toBeEnabled();
  });
});
