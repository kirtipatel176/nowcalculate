import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  320, 360, 375, 390, 414, 430, 640, 768, 1024, 1280, 1440, 1536, 1920, 2560,
] as const;

const REPRESENTATIVE_PAGES = [
  { url: "/calculators/date-and-time/age-calculator/", title: "Age Calculator" },
  { url: "/calculators/education/attendance-calculator/", title: "Attendance Calculator" },
  { url: "/calculators/education/cgpa-calculator/", title: "CGPA Calculator" },
  { url: "/calculators/mathematics/percentage-calculator/", title: "Percentage Calculator" },
  { url: "/calculators/mathematics/scientific-calculator/", title: "Scientific Calculator" },
  { url: "/calculators/basic-calculator/basic-calculator/", title: "Basic Calculator" },
  { url: "/calculators/finance/emi-calculator/", title: "EMI Calculator" },
  { url: "/calculators/finance/loan-calculator/", title: "Loan Calculator" },
  {
    url: "/calculators/investment/compound-interest-calculator/",
    title: "Compound Interest Calculator",
  },
  { url: "/calculators/health/bmi-calculator/", title: "BMI Calculator" },
  { url: "/calculators/fitness/calorie-calculator/", title: "Calorie Calculator" },
  { url: "/converters/kg-to-lbs/", title: "Kilograms to Pounds" },
  { url: "/calculators/finance/mortgage-calculator/", title: "Mortgage Calculator" },
  { url: "/calculators/tax/income-tax-calculator/", title: "Income Tax Calculator" },
  { url: "/calculators/tax/gst-calculator/", title: "GST Calculator" },
  { url: "/calculators/investment/cagr-calculator/", title: "CAGR Calculator" },
  { url: "/calculators/mathematics/fraction-calculator/", title: "Fraction Calculator" },
  { url: "/calculators/mathematics/volume-calculator/", title: "Volume Calculator" },
  { url: "/calculators/fitness/body-fat-calculator/", title: "Body Fat Calculator" },
  { url: "/calculators/automotive/fuel-cost-calculator/", title: "Fuel Cost Calculator" },
] as const;

test.describe("Compact Individual Calculator Pages", () => {
  test("Percentage Calculator displays KaTeX, live calculation steps, expandable table & FAQ", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/calculators/mathematics/percentage-calculator/");

    await expect(
      page.getByRole("heading", { level: 1, name: "Percentage Calculator" })
    ).toBeVisible();

    // Wait for the visit effect so the first edit reaches the hydrated calculator.
    await page.waitForFunction(() => localStorage.getItem("500tools:recent:v1") !== null);

    // Update Percentage input -> updates live results and calculation steps
    const pctInput = page.getByLabel("Percentage", { exact: true });
    await pctInput.fill("20");
    const totalInput = page.getByLabel("Number", { exact: true });
    await totalInput.fill("1500");

    await expect(page.locator("p.calc-primary-result")).toContainText("300");

    await page.getByRole("button", { name: "Calculation steps" }).click();
    await expect(page.getByText("1500 × 20 ÷ 100")).toBeVisible();

    // KaTeX math formula rendered cleanly
    await expect(page.locator("#formula .katex").first()).toBeVisible();

    // Expand full reference table
    await page.getByRole("button", { name: /View full table/i }).click();
    await expect(page.getByText("1/3")).toBeVisible();

    // Expand second FAQ question
    const faqSection = page.locator("#faq");
    const secondBtn = faqSection.locator("button").nth(1);
    await secondBtn.click();
    await expect(secondBtn).toHaveAttribute("aria-expanded", "true");
  });

  test("Scientific Calculator evaluates GRAD trig & SHIFT functions cleanly", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/calculators/mathematics/scientific-calculator/");

    await expect(
      page.getByRole("heading", { level: 1, name: "Scientific Calculator" })
    ).toBeVisible();

    await page.getByRole("button", { name: "grad", exact: true }).click();
    await page.getByRole("button", { name: "All Clear" }).click();
    await page.getByRole("button", { name: "sin", exact: true }).click();
    await page.getByRole("button", { name: "1", exact: true }).click();
    await page.getByRole("button", { name: "0", exact: true }).click();
    await page.getByRole("button", { name: "0", exact: true }).click();
    await page.getByRole("button", { name: ")", exact: true }).click();
    await page.getByRole("button", { name: "=", exact: true }).click();

    await expect(page.getByLabel("Scientific calculator result")).toHaveText("1");
  });

  test("EMI Calculator supports golden values, method comparison, prepayments & schedule tabs", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/calculators/finance/emi-calculator/");

    await expect(page.locator("p.calc-primary-result")).toContainText("₹21,247.04");
    await expect(
      page.getByRole("heading", { name: "Reducing Balance vs. Flat Rate Comparison" })
    ).toBeVisible();

    await page.getByRole("radio", { name: "Flat Rate" }).click();
    await expect(page.locator("p.calc-primary-result")).toContainText("₹25,000.00");

    await page.getByRole("radio", { name: "Reducing Balance" }).click();
    await page.getByLabel("Loan amount", { exact: true }).fill("100000");
    await page.getByLabel("Interest rate", { exact: true }).fill("12");
    await page.getByLabel("Years", { exact: true }).fill("1");
    await page.getByLabel("Months", { exact: true }).fill("0");

    await expect(page.locator("p.calc-primary-result")).toContainText("₹8,884.88");
    await expect(page.getByRole("button", { name: "Export CSV" })).toBeVisible();

    await page.getByRole("button", { name: /Advanced options/i }).click();
    await page.getByLabel("Extra monthly payment", { exact: true }).fill("1000");
    await expect(page.getByText("Months saved")).toBeVisible();

    await page.getByRole("tab", { name: /Monthly Schedule/i }).click();
    await expect(
      page.getByRole("heading", { name: "Monthly Loan Repayment Schedule" })
    ).toBeVisible();
  });

  test("Loan Calculator switches goals, repayment modes, and solves duration", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/calculators/finance/loan-calculator/");

    await expect(page.locator("p.calc-primary-result")).toContainText("₹16,607.15");

    await page.getByRole("button", { name: /Advanced options/i }).click();
    await page.getByLabel("Loan type", { exact: true }).selectOption("interest-only");
    await page.getByLabel("After interest-only period", { exact: true }).selectOption("balloon");
    await expect(page.getByLabel("After interest-only period", { exact: true })).toHaveValue(
      "balloon"
    );

    await page.getByLabel("Loan type", { exact: true }).selectOption("amortizing");
    await page.getByRole("radio", { name: "Duration" }).click();
    await page.getByLabel("Loan amount", { exact: true }).fill("100000");
    await page.getByLabel("Payment amount", { exact: true }).fill("8884.88");
    await page.getByLabel("Interest rate", { exact: true }).fill("12");
    await expect(page.locator("p.calc-primary-result")).toContainText("12 payments");
  });

  test("Compound Interest Calculator supports compounding modes & annual schedule", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/calculators/investment/compound-interest-calculator/");

    await page.getByRole("radio", { name: "One-time" }).click();
    await page.getByLabel("Starting investment", { exact: true }).fill("100000");
    await page.getByLabel("Annual return", { exact: true }).fill("10");
    await page.getByLabel("Years", { exact: true }).fill("2");
    await page.getByLabel("Months", { exact: true }).fill("0");
    await page.getByLabel("Interest added", { exact: true }).selectOption("annual");

    await expect(page.locator("p.calc-primary-result")).toContainText("₹1,21,000.00");
    await expect(
      page.getByRole("heading", { name: "Yearly Investment Growth Schedule" })
    ).toBeVisible();
  });

  test("Calorie Calculator defaults to Mifflin-St Jeor, updates on activity row click & switches formulas", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/calculators/fitness/calorie-calculator/");

    await expect(page.locator("p.calc-primary-result")).toContainText("2,759 kcal/day");
    await expect(page.getByText("1,780 kcal/day").locator("visible=true").first()).toBeVisible();
    await expect(page.getByText("Body fat required").locator("visible=true").first()).toBeVisible();

    // Click Sedentary activity row to update main result
    await page
      .getByRole("button", { name: /Sedentary/i })
      .locator("visible=true")
      .first()
      .click();
    await expect(page.locator("p.calc-primary-result")).toContainText("2,136 kcal/day");

    // Expand Calculation settings and switch to Revised Harris-Benedict (1984)
    await page.getByRole("button", { name: /Calculation settings/i }).click();
    await page.getByRole("radio", { name: /Revised Harris–Benedict/i }).click();
    await expect(
      page.getByText("1,853.632 kcal/day").locator("visible=true").first()
    ).toBeVisible();
  });

  test("Phase 2 calculators compute live verified results on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    await page.goto("/calculators/finance/mortgage-calculator/");
    await expect(page.locator("p.calc-primary-result")).toContainText("$2,547.62");

    await page.goto("/calculators/tax/income-tax-calculator/");
    await expect(page.locator("p.calc-primary-result")).toContainText("₹97,500.00");

    await page.goto("/calculators/mathematics/fraction-calculator/");
    await expect(page.locator("p.calc-primary-result")).toContainText("1/2");

    await page.goto("/calculators/investment/cagr-calculator/");
    await expect(page.locator("p.calc-primary-result")).toContainText("10.15%");
  });

  test("Mobile layout shows full mode labels without truncation and live result summary near top", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 844 });

    for (const url of [
      "/calculators/finance/emi-calculator/",
      "/calculators/finance/loan-calculator/",
      "/calculators/investment/compound-interest-calculator/",
    ]) {
      await page.goto(url);

      // No truncated mode radio labels
      const modeRadios = page.locator('[role="radiogroup"] [role="radio"]');
      const count = await modeRadios.count();
      expect(count).toBeGreaterThanOrEqual(2);
      for (let i = 0; i < count; i++) {
        const box = await modeRadios.nth(i).boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
        const textOverflow = await modeRadios.nth(i).evaluate((el) => {
          return el.scrollWidth > el.clientWidth + 2;
        });
        expect(textOverflow).toBe(false);
      }

      // Live result summary visible within initial 844px mobile viewport
      const summary = page.locator('[aria-live="polite"]').first();
      await expect(summary).toBeVisible();
      const summaryBox = await summary.boundingBox();
      expect((summaryBox?.y ?? 9999) + (summaryBox?.height ?? 0)).toBeLessThan(844);
    }
  });

  for (const width of VIEWPORTS) {
    for (const item of REPRESENTATIVE_PAGES) {
      test(`${item.title} has zero horizontal overflow at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(item.url);

        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth;
        });
        expect(overflow).toBe(false);
      });
    }
  }
});
