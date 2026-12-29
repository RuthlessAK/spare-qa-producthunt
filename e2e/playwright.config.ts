import { defineConfig, devices } from "@playwright/test";

/**
 * CI-ready Playwright config.
 * - Headless by default
 * - No flaky hard-coded waits – rely on Playwright auto-waiting
 * - Single browser (Chromium) for speed; matrix can be expanded later
 * - Cloudflare challenges may still appear; tests are written to be resilient
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["line"], ["junit", { outputFile: "results.xml" }]] : "list",
  timeout: 60_000,
  expect: {
    timeout: 15_000,
  },
  use: {
    baseURL: "https://www.producthunt.com",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    // Realistic desktop viewport
    viewport: { width: 1280, height: 720 },
    // Avoid being overly aggressive as a bot
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
