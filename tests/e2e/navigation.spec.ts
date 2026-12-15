import { expect, test } from "@playwright/test";

const VIEWPORT_WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440, 1920] as const;

test.describe("Phase 02 Header, Navigation & Universal Search", () => {
  test("desktop header mega menu opens and closes with Escape and outside click", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const categoriesButton = page.getByRole("button", { name: "Categories" });
    await categoriesButton.click();
    await expect(categoriesButton).toHaveAttribute("aria-expanded", "true");
    await expect(
      page
        .getByRole("navigation", { name: "Primary navigation" })
        .getByText("Calculator Categories")
    ).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(categoriesButton).toHaveAttribute("aria-expanded", "false");
    await expect(categoriesButton).toBeFocused();

    await categoriesButton.click();
    await expect(categoriesButton).toHaveAttribute("aria-expanded", "true");
    await page.mouse.click(10, 760);
    await expect(categoriesButton).toHaveAttribute("aria-expanded", "false");
  });

  test("universal search dialog opens via button and Cmd/Ctrl+K, closes on Escape, and restores focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const searchButton = page.getByRole("button", { name: "Search calculators" });
    await searchButton.click();

    const dialog = page.getByRole("dialog", { name: "Search 500tools" });
    await expect(dialog).toBeVisible();
    await expect(page.getByLabel("Search calculators and unit converters")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(searchButton).toBeFocused();

    // Verify keyboard shortcut opens search
    const modifier = process.platform === "darwin" ? "Meta+k" : "Control+k";
    await page.keyboard.press(modifier);
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("keyboard shortcut does not hijack typing inside calculator numeric inputs", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/design-system");

    const numericInput = page.getByLabel("Principal amount (live validation)");
    await numericInput.focus();
    const modifier = process.platform === "darwin" ? "Meta+k" : "Control+k";
    await page.keyboard.press(modifier);

    await expect(page.getByRole("dialog", { name: "Search 500tools" })).toHaveCount(0);
  });

  test("mobile drawer opens, expands accordion, and closes on Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuButton = page.getByRole("button", { name: "Open navigation menu" });
    await menuButton.click();

    const drawer = page.getByRole("dialog", { name: "Mobile navigation" });
    await expect(drawer).toBeVisible();

    const categoriesAccordion = drawer.getByRole("button", { name: "Categories" });
    await categoriesAccordion.click();
    await expect(categoriesAccordion).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
  });

  for (const width of VIEWPORT_WIDTHS) {
    test(`header and page have zero horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");

      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(hasOverflow).toBe(false);
    });
  }
});
