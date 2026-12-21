import { expect, test } from "@playwright/test";

test("age starts empty, uses local today and clears the birthday on reset", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 21, 12));
  await page.goto("/calculators/date-and-time/age-calculator/");
  const workspace = page.getByRole("region", { name: "Calculator workspace" });
  const birth = workspace.getByLabel("Date of birth");
  await expect(birth).toHaveValue("");
  await expect(workspace.getByLabel("Age on date")).toHaveValue("2026-12-21");
  await expect(workspace.getByRole("alert")).toHaveCount(0);
  await expect(workspace.getByText("Happy Birthday!")).toHaveCount(0);
  await birth.fill("2001-12-21");
  await expect(workspace.getByText("Happy Birthday!")).toBeVisible();
  await workspace.getByRole("button", { name: "Reset inputs" }).click();
  await expect(birth).toHaveValue("");
  await expect(workspace.getByText("Happy Birthday!")).toHaveCount(0);
});

test("student pages link together and convert only under a selected scheme", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/calculators/education/attendance-calculator/");
  await expect(page.getByRole("heading", { name: /75% attendance for a fixed/ })).toBeVisible();
  const related = page.getByRole("region", { name: "Related calculators" });
  await related.getByRole("link", { name: /CGPA Calculator/ }).click();
  await expect(related.getByRole("link", { name: /Attendance Calculator/ })).toBeVisible();
  await page.getByRole("radio", { name: "CGPA to percentage" }).click();
  const value = page.locator("p.calc-primary-result");
  await page.getByRole("button", { name: /Use semester result/ }).click();
  await expect(value).toHaveText("—");
  const scheme = page.getByLabel("University scheme");
  await scheme.selectOption("vtu");
  await expect(value).toHaveText("79.90%");
  await scheme.selectOption("anna");
  await expect(value).toHaveText("87.40%");
  await page.getByLabel("CGPA out of 10").fill("11");
  await expect(value).toHaveText("—");
  await expect(
    page.getByRole("region", { name: "Calculator workspace" }).getByRole("alert")
  ).toHaveText("Enter a CGPA between 0 and 10.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("GST uses revised presets and supports custom rates on inclusive prices", async ({ page }) => {
  await page.goto("/calculators/tax/gst-calculator/");
  const presets = page.getByRole("group", { name: "GST rate presets" });
  await expect(presets.getByRole("button")).toHaveText(["0%", "5%", "18%", "40%"]);
  await presets.getByRole("button", { name: "40%" }).click();
  const value = page.locator("p.calc-primary-result");
  await expect(value).toContainText("14,000");
  await page.locator("#gst-mode").selectOption("remove");
  await page.locator("#gst-rate").fill("12");
  await page.locator("#gst-amt").fill("11200");
  await expect(value).toContainText("10,000");
  await expect(page.locator('a[href*="pib.gov.in"]')).toBeVisible();
  await page.goto("/calculators/tax/income-tax-calculator/");
  await expect(page.locator('a[href*="incometaxindia.gov.in"]')).toBeVisible();
});
