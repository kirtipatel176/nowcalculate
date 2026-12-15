import { expect, test } from "@playwright/test";

const VIEWPORT_WIDTHS = [
  320, 360, 375, 390, 414, 430, 640, 768, 1024, 1280, 1440, 1536, 1920, 2560,
] as const;

test.describe("Complete Homepage Integration", () => {
  test("renders all core homepage sections and performs basic calculator math", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    // Hero, Basic Calculator, Popular, Categories, Converters, Formulas, FAQ, Footer
    await expect(
      page.getByRole("heading", { level: 1, name: "Free Online Tools and Calculators" })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Basic Calculator" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Frequently used tools" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Popular calculators" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Browse calculators by category" })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Popular unit converters" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Formulas and calculation guides" })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();

    // Perform handheld immediate-execution 2 + 3 × 4 = 20 on Basic Calculator
    const keypad = page.getByRole("group", { name: "Calculator keypad" });
    await keypad.getByRole("button", { name: "2" }).click();
    await keypad.getByRole("button", { name: "Add", exact: true }).click();
    await keypad.getByRole("button", { name: "3" }).click();
    await keypad.getByRole("button", { name: "Multiply" }).click();
    await keypad.getByRole("button", { name: "4" }).click();
    await keypad.getByRole("button", { name: "Equals" }).click();

    await expect(page.getByLabel("Calculator result", { exact: true })).toHaveText("20");

    // Filter Popular Calculators by Finance tab
    await page.getByRole("tab", { name: "Finance" }).click();
    await expect(
      page.locator("section[aria-labelledby='popular-calculators-heading']").getByRole("link", {
        name: /EMI Calculator/i,
      })
    ).toBeVisible();
  });

  test("records recently used calculator visit and supports favorites", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/calculators/finance/emi-calculator/");

    await expect(page.getByRole("heading", { level: 1, name: "EMI Calculator" })).toBeVisible();
    await page.getByRole("button", { name: /Save EMI Calculator/i }).click();
    await expect(page.getByRole("button", { name: /Remove EMI Calculator/i })).toBeVisible();

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Recently used" })).toBeVisible();
    await page.getByRole("button", { name: "Clear history" }).click();
    await expect(page.getByRole("heading", { name: "Recently used" })).toHaveCount(0);
  });

  test("all internal homepage links resolve with HTTP 200", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll("a[href^='/']"));
      return Array.from(new Set(anchors.map((a) => a.getAttribute("href")).filter(Boolean)));
    });

    for (const href of hrefs) {
      if (!href || href.startsWith("/#")) continue;
      const cleanPath = href.split("#")[0];
      const response = await request.get(cleanPath);
      expect(response.status(), `Broken internal link: ${cleanPath}`).toBe(200);
    }
  });

  for (const width of VIEWPORT_WIDTHS) {
    test(`homepage has zero horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");

      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(hasOverflow).toBe(false);
    });
  }
});
