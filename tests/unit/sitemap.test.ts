import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Sitemap and crawler settings", () => {
  it("keeps a noindex preview private from crawlers even with a public origin", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://preview.example.org");
    vi.stubEnv("NEXT_PUBLIC_NOINDEX", "true");
    const { default: robots } = await import("@/app/robots");
    const { default: sitemap } = await import("@/app/sitemap");
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(sitemap()).toEqual([]);
  });

  it("uses one configured origin for robots, sitemap and metadata", async () => {
    const origin = "https://tools.example.org";
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin + "/");
    vi.stubEnv("NEXT_PUBLIC_NOINDEX", "false");
    const { default: robots } = await import("@/app/robots");
    const { default: sitemap } = await import("@/app/sitemap");
    const { buildPageMetadata } = await import("@/lib/seo/metadata");
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: origin + "/sitemap.xml",
    });
    const entries = sitemap();
    const urls = new Set(entries.map(({ url }) => url));
    expect(urls.size).toBe(entries.length);
    for (const url of urls) {
      expect(new URL(url).origin).toBe(origin);
      expect(url.endsWith("/")).toBe(true);
      expect(url).not.toMatch(/\/(design-system|search|recent|favorites)\//);
    }
    const metadata = buildPageMetadata({
      title: "Attendance Calculator",
      path: "/calculators/education/attendance-calculator",
      description: "Check attendance",
      keywords: ["Attendance calculator", " attendance calculator ", "75% attendance"],
    });
    expect(metadata.keywords).toEqual(["Attendance calculator", "75% attendance"]);
    expect(urls.has(String(metadata.alternates?.canonical))).toBe(true);
  });
});
