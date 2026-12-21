import { expect, test } from "@playwright/test";

const VIEWPORT_WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440, 1920] as const;

test.describe("Phase 03 Homepage Hero & Universal Search", () => {
  test("homepage renders hero content, semantic landmarks, and does not auto-focus search", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const h1 = page.getByRole("heading", { level: 1, name: "Free Online Tools and Calculators" });
    await expect(h1).toBeVisible();
    await expect(
      page.getByText(/54 free calculators and unit converters for money, maths, health and study/)
    ).toBeVisible();
    const popular = page.getByRole("navigation", { name: "Popular searches" });
    for (const name of ["Attendance", "CGPA"]) {
      await expect(popular.getByRole("link", { name })).toHaveAttribute(
        "href",
        `/calculators/education/${name.toLowerCase()}-calculator/`
      );
    }

    const searchInput = page.getByRole("combobox", { name: "Search for a calculator" });
    await expect(searchInput).toBeVisible();
    await expect(searchInput).not.toBeFocused();
  });

  test("submitting hero search navigates to /search, supports clear and browser back/forward", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const searchInput = page.getByRole("combobox", { name: "Search for a calculator" });
    await searchInput.fill("compound interest");
    await page.getByRole("button", { name: "Search", exact: true }).click();

    await expect(page).toHaveURL(/\/search\/?\?q=compound(\+|%20)interest/);
    await expect(page.getByRole("heading", { level: 1, name: "Search results" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Compound Interest Calculator/i })).toBeVisible();

    // Verify noindex metadata on /search
    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(robotsMeta).toContain("noindex");

    // Clear search
    await page.getByRole("button", { name: "Clear search query" }).click();
    await expect(page).toHaveURL(/\/search\/?$/);

    // Browser back / forward
    await page.goBack();
    await expect(page).toHaveURL(/\/search\/?\?q=compound(\+|%20)interest/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/search\/?\?q=compound(\+|%20)interest/);

    // Empty search state on unknown query
    await page.goto("/search/?q=zzzznonexistenttool");
    await expect(page.getByText("No calculators found.")).toBeVisible();
    await expect(page.getByText("Try a different calculator name or keyword.")).toBeVisible();
  });

  for (const width of VIEWPORT_WIDTHS) {
    test(`homepage and search page have zero horizontal overflow at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });

      await page.goto("/");
      const homeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(homeOverflow).toBe(false);

      await page.goto("/search?q=emi");
      const searchOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(searchOverflow).toBe(false);
    });
  }
});
