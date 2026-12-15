# 500tools SEO & Structured Data Guidelines

## 1. Domain, Branding, and Canonical Policy

- **Brand Name**: `500tools`
- **Production Origin**: `https://500tools.online`
- **Tagline**: `Everyday tools. One place.`
- **Trailing Slashes**: Next.js is configured with `output: "export"` and `trailingSlash: true`. All canonical URLs for page routes include a trailing slash (for example, `https://500tools.online/calculators/finance/emi-calculator/`). Static asset URLs (`/og-image.png`, `/sitemap.xml`, `/icon-512.png`) omit trailing slashes.
- **Staging / Preview Isolation**: Set `NEXT_PUBLIC_NOINDEX=true` or use a localhost `NEXT_PUBLIC_SITE_URL` in preview environments so staging builds emit `noindex` and `Disallow: /`. Production builds default to `https://500tools.online` with indexing enabled.

## 2. Metadata & Registry Rules

- All 54 published tools (46 calculators and 8 unit converters) store `seoTitle`, `seoDescription`, `primaryKeyword`, `keywords`, `status`, and `lastReviewedAt` in `src/data/calculators.ts`.
- Never append a duplicate `| 500tools` suffix on calculator/converter detail routes.
- Only `status: "published"` tools and categories with at least one published tool appear in `sitemap.xml`, navigation, and search.
- Utility and development routes (`/design-system`, `/search`, `/favorites`, `/recent`) always carry `noIndex: true` and are excluded from `sitemap.xml`.

## 3. Internationalization & Language

- The current release serves English (`lang="en"`, `og:locale="en_US"`) for a global audience.
- Do not emit `hreflang` tags for unimplemented translations or perform IP-based redirects.
- Support international units and currency formatting cleanly without implying live exchange-rate conversion unless an exchange-rate source exists.
- Clearly label jurisdiction-specific calculators (such as India Income Tax and India GST) with supported financial years and rules.

## 4. Structured Data Policy

- Homepage: `WebSite` + `Organization`.
- Calculator & Converter pages: `WebPage` + `WebApplication` + `BreadcrumbList`.
- Category & Directory pages: `CollectionPage` + `ItemList` (where applicable) + `BreadcrumbList`.
- Informational pages: `AboutPage` (`/about`), `ContactPage` (`/contact`), or `WebPage` + `BreadcrumbList`.
- Never fabricate `aggregateRating`, `review`, author credentials, or unsupported rich-result properties.

## 5. Advertising & `ads.txt`

- Advertising is inactive until approved and explicitly configured.
- Leave `public/ads.txt` unpublished until a real authorized publisher record is supplied. Never publish placeholder publisher IDs.
