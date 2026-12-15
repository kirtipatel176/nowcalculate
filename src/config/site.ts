const DEFAULT_LOCAL_URL = "http://localhost:3000";
const PRODUCTION_URL = "https://500tools.online";

function resolveBaseUrl(): { baseUrl: string; isProductionUrlConfigured: boolean } {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  const forceNoIndex = process.env.NEXT_PUBLIC_NOINDEX === "true";

  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      const isLocal =
        parsed.hostname === "localhost" ||
        parsed.hostname === "127.0.0.1" ||
        parsed.hostname === "0.0.0.0";
      return {
        baseUrl: parsed.origin,
        isProductionUrlConfigured: !isLocal && !forceNoIndex,
      };
    } catch {
      return { baseUrl: DEFAULT_LOCAL_URL, isProductionUrlConfigured: false };
    }
  }

  if (process.env.NODE_ENV === "production" && !forceNoIndex) {
    return { baseUrl: PRODUCTION_URL, isProductionUrlConfigured: true };
  }

  return { baseUrl: DEFAULT_LOCAL_URL, isProductionUrlConfigured: false };
}

const resolvedUrl = resolveBaseUrl();

export const SITE_CONFIG = {
  name: "500tools",
  domain: "500tools.online",
  url: PRODUCTION_URL,
  tagline: "Everyday tools. One place.",
  description:
    "Explore free online calculators, unit converters and everyday tools for finance, math, health, education and more. Fast and easy to use on any device.",
  language: "en",
  locale: "en",
  ogLocale: "en_US",
  themeColor: "#2563EB",
  backgroundColor: "#F4F5FA",
  baseUrl: resolvedUrl.baseUrl,
  isProductionUrlConfigured: resolvedUrl.isProductionUrlConfigured,
} as const;
