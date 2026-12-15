import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (!SITE_CONFIG.isProductionUrlConfigured) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: buildCanonicalUrl("/sitemap.xml"),
  };
}
