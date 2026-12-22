import { expect, test } from "@playwright/test";

test("AdSense verification is public and the script requires opt-in", async ({ page }) => {
  const client = "ca-pub-4477770967729392";
  const url = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
  let requests = 0;
  await page.route(url, async (route) => {
    requests++;
    await route.fulfill({ contentType: "application/javascript", body: "" });
  });
  const ads = await page.request.get("/ads.txt");
  expect((await ads.text()).trim()).toBe("google.com, pub-4477770967729392, DIRECT, f08c47fec0942fa0");
  await page.goto("/cookie-policy/#manage");
  await expect(page.locator('meta[name="google-adsense-account"]')).toHaveAttribute("content", client);
  const toggle = page.getByRole("checkbox", { name: /Allow Google AdSense/ });
  await expect(toggle).not.toBeChecked();
  expect(requests).toBe(0);
  await toggle.check();
  await expect(page.locator(`script[src="${url}"]`)).toHaveAttribute("crossorigin", "anonymous");
  await expect.poll(() => requests).toBe(1);
  await Promise.all([page.waitForEvent("load"), toggle.uncheck()]);
  await expect(toggle).not.toBeChecked();
  await page.goto("/");
  await expect(page.locator(`script[src="${url}"]`)).toHaveCount(0);
  expect(requests).toBe(1);
});
