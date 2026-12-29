import { test, expect } from "@playwright/test";

test.describe("Global navigation", () => {
  test("primary navigation contains a working home link", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const homeLink = page.getByRole("link", { name: /product hunt/i }).first();
    await expect(homeLink, "Product Hunt home link should be visible").toBeVisible();
    await expect(homeLink).toHaveAttribute("href", /\//);

    await homeLink.click();
    await expect(page).toHaveURL("https://www.producthunt.com/");
  });
});
