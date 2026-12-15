import { expect, test } from "@playwright/test";

const VIEWPORT_WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440, 1920] as const;

test.describe("Phase 01 Foundation & Design System", () => {
  test("home page renders brand and design-system preview loads cleanly", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Free Online Tools and Calculators" })
    ).toBeVisible();
    await expect(page.getByRole("banner").getByText("500", { exact: true })).toBeVisible();
    await expect(page.getByRole("banner").getByText("tools", { exact: true })).toBeVisible();

    await page.goto("/design-system");
    await expect(page).toHaveURL(/\/design-system/);
    await expect(page.getByRole("heading", { name: "500tools Design System" })).toBeVisible();
  });

  test("design system interactive validation and error states work", async ({ page }) => {
    await page.goto("/design-system");
    const input = page.getByLabel("Principal amount (live validation)");
    await input.fill("-10");
    await expect(page.getByText("Principal amount cannot be negative.")).toBeVisible();

    await page.getByRole("button", { name: "Reset to 250,000" }).click();
    await expect(input).toHaveValue("250000");
    await expect(page.getByText("Principal amount cannot be negative.")).toHaveCount(0);
  });

  for (const width of VIEWPORT_WIDTHS) {
    test(`has zero horizontal overflow at ${width}px width`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/design-system");

      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(hasOverflow).toBe(false);
    });
  }
});
