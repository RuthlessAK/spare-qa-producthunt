import { test, expect } from "@playwright/test";

test.describe("Topics", () => {
  test("topic landing page exposes topic navigation", async ({ page }) => {
    const response = await page.goto("/topics", { waitUntil: "domcontentloaded" });
    expect(response, "Topics navigation should return a response").not.toBeNull();
    expect(response!.status()).toBeLessThan(400);

    const topicLink = page.locator('a[href*="/topics/"]').first();
    await expect(topicLink, "Topics page should expose at least one topic link").toBeVisible();

    const href = await topicLink.getAttribute("href");
    expect(href).toBeTruthy();
    await topicLink.click();
    await expect(page).toHaveURL(/\/topics\//);
    await expect(page.locator("h1, main h2").first()).toBeVisible();
  });
});
