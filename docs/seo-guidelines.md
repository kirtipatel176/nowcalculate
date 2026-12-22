# 500tools SEO & Structured Data Guidelines

## 1. Domain, Branding, and Canonical Policy

- **Brand Name**: `500tools`
- **Production Origin**: `https://500tools.online`
- **Tagline**: `Everyday tools. One place.`
- **Trailing Slashes**: Next.js is configured with `output: "export"` and `trailingSlash: true`. All canonical URLs for page routes include a trailing slash (for example, `https://500tools.online/calculators/finance/emi-calculator/`). Static asset URLs (`/og-image.png`, `/sitemap.xml`, `/icon-512.png`) omit trailing slashes.
- **Staging / Preview Isolation**: Set `NEXT_PUBLIC_NOINDEX=true` or use a localhost `NEXT_PUBLIC_SITE_URL` in preview environments so staging builds emit `noindex` and `Disallow: /`. Production builds default to `https://500tools.online` with indexing enabled.

## 2. Metadata & Registry Rules

- All 64 published tools (51 calculators, 8 unit converters and 5 utilities) store `seoTitle`, `seoDescription`, `primaryKeyword`, `keywords`, `status`, and `lastReviewedAt` in `src/data/calculators.ts` and `src/data/learning-tools.ts`.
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

## 6. Sitemap and metadata checks

- Run `pnpm build`, then `pnpm seo:audit --csv` to check the production export and create `build/seo-inventory.csv` outside the deployed directory. Each row lists one canonical URL with its title, heading, description, keywords, crawler directives, known modification date and social preview settings.
- Keep titles and descriptions in page metadata. The HTML directory at `/sitemap/` links to the public pages and the machine-readable `/sitemap.xml`. Keep the XML file limited to canonical page URLs and supported sitemap fields.
- Update known significant content dates in the tool registry or `PAGE_UPDATES` in `src/app/sitemap.ts`. Leave unknown dates blank. Never use the build time as a substitute.
- Use a clear primary phrase in the title, heading or description. The keywords field is for editorial reference. [Google ignores the keywords tag](https://developers.google.com/search/docs/crawling-indexing/special-tags) and [ignores priority and change frequency in sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
- Production robots.txt allows crawling so search engines can read page-level noindex directives. Preview builds disable crawling and emit an empty sitemap. Recheck the served robots.txt and sitemap after deployment because CDN settings may change crawler rules.
