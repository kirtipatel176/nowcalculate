import { expect, test } from "@playwright/test";

const LEGAL_ROUTES = [
  "/about/",
  "/contact/",
  "/privacy-policy/",
  "/terms-and-conditions/",
  "/disclaimer/",
  "/cookie-policy/",
  "/editorial-policy/",
  "/methodology/",
  "/corrections/",
  "/accessibility/",
  "/advertising-policy/",
  "/financial-disclaimer/",
  "/medical-disclaimer/",
  "/sitemap/",
  "/request-calculator/",
  "/report-error/",
  "/faq/",
] as const;

test.describe("Legal, Trust & Informational Pages", () => {
  for (const route of LEGAL_ROUTES) {
    test(`${route} loads with single H1 and zero overflow at 320px and 1280px`, async ({
      page,
    }) => {
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(route);
        expect(response?.status()).toBe(200);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("h1")).toBeVisible();

        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(hasOverflow, `Horizontal overflow at ${width}px on ${route}`).toBe(false);
      }
    });
  }

  test("custom 404 page renders helpful navigation and invalid routes return 404", async ({
    page,
  }) => {
    const missingResponse = await page.goto("/this-page-does-not-exist-404/");
    expect(missingResponse?.status()).toBe(404);

    const notFoundResponse = await page.goto("/404.html");
    expect(notFoundResponse?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Return to homepage" })).toBeVisible();
  });
});
