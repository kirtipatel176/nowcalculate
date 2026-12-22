import { expect, test, type Page, type Locator } from "@playwright/test";
import { LEARNING_TOOLS } from "../../src/data/learning-tools";

const widths = [320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440, 1920];
const pathFor = (tool: (typeof LEARNING_TOOLS)[number]) =>
  (tool.canonicalPath ?? "/calculators/" + tool.category + "/" + tool.slug) + "/";
const button = (root: Locator, name: string) => root.getByRole("button", { name, exact: true });
const open = async (page: Page, id: string) => {
  const tool = LEARNING_TOOLS.find((t) => t.id === id)!;
  await page.goto(pathFor(tool));
  const panel = page.locator(".workbench");
  await expect(panel).toBeVisible();
  return panel;
};
const browserErrors = new WeakMap<Page, string[]>();
test.afterEach(async ({ page }) => {
  expect(browserErrors.get(page)).toEqual([]);
});
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  browserErrors.set(page, errors);
});
test("new homepage cards and category links reach every canonical tool", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Categories", exact: true }).click();
  await expect(page.locator('header a[href="/converters/unit-conversion/"]')).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator("#new-calculators-heading")).toHaveCount(0);
  const directory = page.locator("section[aria-labelledby=popular-calculators-heading]");
  for (const [category, name] of Object.entries({
    mathematics: "Math",
    education: "Education",
    everyday: "Everyday",
  })) {
    await directory.getByRole("tab", { name, exact: true }).click();
    for (const tool of LEARNING_TOOLS) {
      const card = directory.locator('a[href="' + pathFor(tool) + '"]');
      if (tool.category === category) {
        await expect(card).toBeVisible();
        await expect(card).toHaveCSS("border-radius", "8px");
      } else await expect(card).toHaveCount(0);
    }
  }
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    expect(await directory.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
  }
  for (const category of new Set(LEARNING_TOOLS.map((t) => t.category))) {
    await page.goto("/calculators/" + category + "/");
    for (const tool of LEARNING_TOOLS.filter((t) => t.category === category)) {
      await expect(page.locator('main a[href="' + pathFor(tool) + '"]').first()).toBeVisible();
    }
  }
});
for (const tool of LEARNING_TOOLS) {
  test(
    tool.name + " metadata, keyboard focus and reflow with either system preference",
    async ({ page }) => {
      const root = await open(page, tool.id);
      await expect(page).toHaveTitle(tool.seoTitle);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(tool.name);
    await expect(page.locator("#formula math")).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        "https://500tools.online" + pathFor(tool)
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        tool.seoDescription
      );
      for (const type of ["BreadcrumbList", "WebApplication"])
        expect(await page.locator('script[type="application/ld+json"]').allTextContents()).toEqual(
          expect.arrayContaining([expect.stringContaining(type)])
        );
      for (const colorScheme of ["light", "dark"] as const) {
        if (tool.id === "graphing-calculator" && colorScheme === "dark")
          await root.getByText("Math keyboard").click();
        await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
        await expect(root).toHaveCSS("background-color", "rgb(255, 255, 255)");
        for (const width of widths) {
          await page.setViewportSize({ width, height: 840 });
          const issues = await root.evaluate((el) => {
            const failures: string[] = [];
            const rect = el.getBoundingClientRect();
            if (
              document.documentElement.scrollWidth > innerWidth + 1 ||
              rect.right > innerWidth + 1 ||
              el.scrollWidth > el.clientWidth + 1
            )
              failures.push("page overflow");
            const nodes = Array.from(
              el.querySelectorAll<HTMLElement>(
                "button,summary,textarea,select,input:not([type=checkbox]),label.check,strong,canvas"
              )
            );
            const visible = nodes.filter(
              (n) =>
                n.checkVisibility({ contentVisibilityAuto: true }) &&
                n.getBoundingClientRect().width > 0
            );
            for (const [i, node] of visible.entries()) {
              const r = node.getBoundingClientRect();
              if (r.left < rect.left - 1 || r.right > rect.right + 1)
                failures.push("out of bounds " + node.outerHTML.slice(0, 90));
              if (!node.matches("strong") && (r.height < 43.9 || r.width < 43.9))
                failures.push("target " + node.outerHTML.slice(0, 90));
              if (node.matches("strong,button,summary") && node.scrollWidth > node.clientWidth + 1)
                failures.push("clipped " + node.textContent);
              for (const prior of visible.slice(0, i)) {
                const p = prior.getBoundingClientRect();
                if (
                  Math.min(r.right, p.right) - Math.max(r.left, p.left) > 1 &&
                  Math.min(r.bottom, p.bottom) - Math.max(r.top, p.top) > 1
                )
                  failures.push(
                    "overlap " +
                      node.outerHTML.slice(0, 55) +
                      " and " +
                      prior.outerHTML.slice(0, 55)
                  );
              }
            }
            return failures;
          });
          expect(issues, tool.name + " " + colorScheme + " " + width).toEqual([]);
        }
      }
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.evaluate(() => {
        document.documentElement.style.zoom = "200%";
      });
      expect(
        await root.evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth + 1
        )
      ).toBeTruthy();
      await root.locator("button:enabled, input").first().focus();
      await page.keyboard.press("Tab");
      await expect(root.locator(":focus-visible")).toHaveCSS("outline-style", "solid");
      await expect(root).not.toContainText(/NaN|Infinity/);
    }
  );
}
async function simulated(page: Page) {
  await page.clock.install({ time: new Date("2026-12-22T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-12-22T12:00:01Z"));
}
test("countdown pause, deadline recovery, chime, repeat and Pomodoro", async ({ page }) => {
  await simulated(page);
  await page.addInitScript(() => {
    const original = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      document.body.dataset.chimes = String(Number(document.body.dataset.chimes ?? 0) + 1);
      return original.call(this);
    };
  });
  const root = await open(page, "online-timer");
  const timer = root.getByRole("timer");
  await button(root, "60 min").click();
  await expect(timer).toHaveText("01:00:00");
  await button(root, "1 min").click();
  await root.locator("#timer-2").fill("60");
  await expect(button(root, "Start")).toBeDisabled();
  await root.locator("#timer-2").fill("30");
  await expect(timer).toHaveText("00:01:30");
  await button(root, "Start").click();
  await page.clock.fastForward(15000);
  await expect(page).toHaveTitle(/00:01:15/);
  await button(root, "Pause").click();
  await page.clock.fastForward(60000);
  await expect(timer).toHaveText("00:01:15");
  await button(root, "Resume").click();
  await page.clock.fastForward(90000);
  await expect(timer).toHaveText("00:00:00");
  await page.clock.fastForward(1000);
  await expect(page.locator("body")).toHaveAttribute("data-chimes", "1");
  await button(root, "Reset").click();
  await root.getByText("Sound and notifications").click();
  await root.getByLabel("Alarm sound").uncheck();
  await button(root, "Study").click();
  await expect(timer).toHaveText("00:25:00");
  await button(root, "Pomodoro").click();
  await root.locator("#timer-3").fill("1");
  await root.locator("#timer-6").fill("2");
  await root.getByLabel("Repeat cycle").check();
  await button(root, "Start").click();
  await page.clock.fastForward(60000);
  await expect(root.getByRole("status").first()).toHaveText("Short break");
  await page.clock.fastForward(360000);
  await expect(root.getByRole("status").first()).toHaveText("Long break");
  await page.clock.fastForward(900000);
  await expect(root.getByRole("status").first()).toHaveText("Focus 1 of 2");
  await expect(page.locator("body")).toHaveAttribute("data-chimes", "1");
});
test("monotonic stopwatch shortcuts, laps, pause, export and reset", async ({ page }) => {
  await simulated(page);
  const root = await open(page, "online-stopwatch");
  await expect(root.getByRole("timer")).toHaveText("00:00:00.00");
  await page.keyboard.press("Space");
  await page.clock.fastForward(10000);
  await page.keyboard.press("l");
  await page.keyboard.press("Space");
  await page.clock.fastForward(23000);
  await expect(root.getByRole("timer")).toHaveText("00:00:10.00");
  await page.keyboard.press("Space");
  await page.clock.fastForward(15000);
  await page.keyboard.press("l");
  await page.keyboard.press("Space");
  await expect(root.locator("tbody tr")).toHaveCount(2);
  await expect(root.locator(".readout")).toContainText("00:00:12.50");
  await expect(root.getByRole("timer")).toHaveText("00:00:25.00");
  const file = page.waitForEvent("download");
  await button(root, "Export CSV").click();
  expect((await file).suggestedFilename()).toBe("laps.csv");
  await page.keyboard.press("r");
  await expect(root.locator("tbody tr")).toHaveCount(0);
  await expect(root.getByRole("timer")).toHaveText("00:00:00.00");
});
test("interactive graph supports inspection, domains, edits and PNG", async ({ page }) => {
  const root = await open(page, "graphing-calculator");
  await root.getByText("Table of values").click();
  const point = root.getByLabel("Inspect x");
  await point.fill("3");
  await expect(root.locator("tbody tr").nth(2).locator("td")).toHaveText(["3", "9", "9"]);
  await point.fill("-1.5");
  await expect(root.locator("tbody tr").nth(2).locator("td").nth(1)).toHaveText("2.25");
  await root.locator("#eq-0").fill("sqrt(x)");
  await expect(root.locator("tbody tr").nth(2)).toContainText("undefined");
  await root.locator("#eq-0").fill("sin(x)");
  await button(root, "Degrees").click();
  await point.fill("90");
  await expect(root.locator("tbody tr").nth(2).locator("td").nth(1)).toHaveText("1");
  await root.getByLabel("Show equation 2").uncheck();
  await expect(root.locator("th")).toHaveCount(2);
  await root.locator("#eq-0").fill("alert(1)");
  await expect(root.getByRole("alert")).toBeVisible();
  await root.locator("#eq-0").fill("1/x");
  const canvas = root.locator("canvas");
  const pixels = () => canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  const before = await pixels();
  await canvas.press("ArrowRight");
  await button(root, "Zoom in").click();
  await button(root, "Grid").click();
  await expect.poll(pixels).not.toBe(before);
  await button(root, "Reset graph").click();
  const file = page.waitForEvent("download");
  await button(root, "Export PNG").click();
  expect((await file).suggestedFilename()).toBe("graph.png");
  await button(root, "Clear all").click();
  await expect(button(root, "Export PNG")).toBeDisabled();
  await button(root, "+ Add equation").click();
  await expect(root.getByLabel("Equation 2", { exact: true })).toBeVisible();
});
test("independent coin batches, custom labels, reduced motion and reset", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const root = await open(page, "coin-flip");
  await root.getByLabel("Heads label").fill("A");
  await root.getByLabel("Tails label").fill("B");
  await root.locator("select").selectOption("1000");
  await button(root, "Flip coin").click({ clickCount: 2 });
  await expect(root.locator(".coin")).toHaveCSS("animation-name", "none");
  await expect(root.locator("strong")).toHaveText(/^[AB]$/);
  await expect(root.locator("h2")).toHaveText("2000 flips");
  const counts = await root
    .locator("progress")
    .evaluateAll((nodes) => nodes.map((n) => (n as HTMLProgressElement).value));
  expect(counts[0] + counts[1]).toBe(2000);
  await button(root, "Reset history").click();
  await expect(root.locator("h2")).toHaveText("0 flips");
  await root.getByLabel("Heads label").fill("B");
  await expect(button(root, "Flip coin")).toBeDisabled();
});
test("inclusive random picker catches invalid draws and exports sorted values", async ({
  page,
}) => {
  const root = await open(page, "random-number-generator");
  await button(root, "1–10").click();
  await root.getByLabel("Allow duplicates").uncheck();
  await root.locator("#qty").fill("11");
  await expect(button(root, "Generate")).toBeDisabled();
  await expect(root.getByRole("alert")).toContainText("fewer");
  await root.locator("#qty").fill("10");
  await root.locator("select").selectOption("Ascending");
  await button(root, "Generate").click();
  await expect(root.locator("strong")).toHaveText("1, 2, 3, 4, 5, 6, 7, 8, 9, 10");
  await root.locator("select").selectOption("Descending");
  await button(root, "Generate").click();
  await expect(root.locator("strong")).toHaveText("10, 9, 8, 7, 6, 5, 4, 3, 2, 1");
  const file = page.waitForEvent("download");
  await button(root, "Export CSV").click();
  expect((await file).suggestedFilename()).toBe("numbers.csv");
  await button(root, "Clear history").click();
  await expect(root.locator("strong")).toHaveText("—");
  await root.locator("#min").fill("");
  await expect(button(root, "Generate")).toBeDisabled();
});
test("word counter editing, privacy, targets, clipboard, export and full screen", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const root = await open(page, "word-counter");
  const editor = root.locator("textarea");
  const requests: string[] = [];
  page.on("request", (req) => requests.push(req.url() + (req.postData() ?? "")));
  await page.evaluate(() =>
    navigator.clipboard.writeText("Hello हिन्दी ગુજરાતી text. ".repeat(1600))
  );
  await editor.focus();
  await editor.press("ControlOrMeta+v");
  await expect(root.locator(".totals strong").first()).toHaveText("6400");
  await editor.fill("word ".repeat(1000));
  await editor.fill("Hello world");
  await expect(root.locator(".totals strong")).toHaveText(["2", "11"]);
  await root.locator("#word-target").fill("3");
  await expect(root.locator("progress")).toHaveAttribute("value", "2");
  await button(root, "Copy text").click();
  await expect(root.getByText("Copied", { exact: true })).toBeVisible();
  await button(root, "Clear").click();
  await button(root, "Undo").click();
  await expect(editor).toHaveValue("Hello world");
  await button(root, "Clear").click();
  await button(root, "Paste").click();
  await expect(editor).toHaveValue("Hello world");
  await root.getByText("Change case").click();
  await button(root, "UPPERCASE").click();
  await expect(editor).toHaveValue("HELLO WORLD");
  await editor.fill("privacyMarker20941 नमस्ते ગુજરાતી 🙂");
  await expect(root.locator(".totals strong").first()).toHaveText("3");
  await button(root, "Full screen").click();
  await expect(root).toHaveClass(/expanded/);
  await button(root, "Exit full screen").click();
  await expect(root).not.toHaveClass(/expanded/);
  const file = page.waitForEvent("download");
  await button(root, "Download TXT").click();
  expect((await file).suggestedFilename()).toBe("writing.txt");
  expect(requests.join(" ")).not.toContain("privacyMarker20941");
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(
    "privacyMarker20941"
  );
  await page.reload();
  await expect(editor).toHaveValue("");
});
for (const [id, input, expected, invalid] of [
  ["factor-calculator", "12", "6 positive factors", "0"],
  ["prime-number-checker", "25", "Composite number", "2.5"],
  ["lcm-calculator", "-4 6", "12", "7"],
  ["gcf-calculator", "-12,18", "6", "1,,2"],
]) {
  test(id + " validates and resets", async ({ page }) => {
    const root = await open(page, id);
    const field = root.locator("input");
    await field.fill(input);
    await expect(root.locator("strong")).toHaveText(expected);
    await field.fill(invalid);
    await expect(root.getByRole("alert")).toBeVisible();
    await expect(root.locator("strong")).toHaveCount(0);
    if (id.startsWith("gcf") || id.startsWith("lcm")) {
      await field.fill("0,0");
      await expect(root.locator("strong")).toHaveText("0");
      await expect(root.locator(".chips")).toHaveCount(0);
    }
    await field.fill("");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await button(root, "Reset").click();
    await expect(root.locator("strong")).toBeVisible();
  });
}
