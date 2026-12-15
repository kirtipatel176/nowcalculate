# 500tools.online Production Launch Checklist

## Automated Pre-Deployment Verification

- [ ] `pnpm install --frozen-lockfile` succeeds cleanly
- [ ] `pnpm typecheck` passes with 0 errors
- [ ] `pnpm lint` passes with 0 errors
- [ ] `pnpm test` passes all unit & regression tests
- [ ] `pnpm build` exports static assets cleanly to `out/`
- [ ] `pnpm seo:audit` reports 0 errors on `out/`
- [ ] `pnpm test:e2e` passes across mobile, tablet, and desktop viewports with 0 horizontal overflow

## Technical SEO & Assets

- [ ] `https://500tools.online/sitemap.xml` includes all published indexable pages and excludes `noindex` routes
- [ ] `https://500tools.online/robots.txt` allows crawling and points to `https://500tools.online/sitemap.xml`
- [ ] `https://500tools.online/manifest.webmanifest` loads with `display: "standalone"` and valid `192x192` / `512x512` icons
- [ ] Favicon assets (`favicon.ico`, `favicon.svg`, `favicon-96x96.png`, `apple-touch-icon.png`) and `og-image.png` (`1200x630`) resolve with HTTP 200
- [ ] `public/_headers` security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) applied at CDN/Cloudflare Pages edge
- [ ] Unknown routes return HTTP 404 via `404.html` rather than redirecting to `/`

## Operator & Post-Deployment Approvals (Requires User Action)

- [ ] Configure verified operator legal entity and public contact email on `/contact` and `/privacy-policy`
- [ ] Deploy static `out/` artifact to hosting/CDN (e.g., Cloudflare Pages) with HTTPS and `www` → non-`www` redirect
- [ ] Verify domain in Google Search Console via DNS TXT record and submit `https://500tools.online/sitemap.xml`
- [ ] Verify domain in Bing Webmaster Tools and submit sitemap
- [ ] If advertising (e.g., Google AdSense) is approved, publish verified `public/ads.txt` record and consent management UI before enabling ad scripts
- [ ] If analytics (e.g., GA4) is approved, configure verified measurement ID with consent controls and ensure zero sensitive calculator inputs are transmitted
