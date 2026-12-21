#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve(process.cwd(), "out");
const EXPECTED_ORIGIN = "https://500tools.online";
const NOINDEX_ROUTES = new Set(["/design-system/", "/search/", "/favorites/", "/recent/"]);
const REQUIRED_ASSETS = [
  "favicon.ico",
  "favicon.svg",
  "favicon-96x96.png",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "logo.svg",
  "og-image.png",
  "manifest.webmanifest",
  "robots.txt",
  "sitemap.xml",
];

const errors = [];
const warnings = [];

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .trim();
}

function walkHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_next") continue;
      results.push(...walkHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      results.push(full);
    }
  }
  return results.sort();
}

function fileToRoute(filePath) {
  const rel = path.relative(OUT_DIR, filePath).replace(/\\/g, "/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return `/${rel.slice(0, -"/index.html".length)}/`;
  return `/${rel}`;
}

function resolveOutRoute(href) {
  const clean = href.split("#")[0].split("?")[0];
  if (!clean || clean === "/") {
    return fs.existsSync(path.join(OUT_DIR, "index.html"));
  }
  const trimmed = clean.replace(/^\/+/, "").replace(/\/+$/, "");
  const candidates = [
    path.join(OUT_DIR, trimmed),
    path.join(OUT_DIR, trimmed, "index.html"),
    path.join(OUT_DIR, `${trimmed}.html`),
  ];
  return candidates.some((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}

function getMetaContent(html, attr, name) {
  const pattern1 = new RegExp(
    `<meta[^>]*\\b${attr}=["']${name}["'][^>]*\\bcontent=["']([^"']*)["'][^>]*>`,
    "i"
  );
  const pattern2 = new RegExp(
    `<meta[^>]*\\bcontent=["']([^"']*)["'][^>]*\\b${attr}=["']${name}["'][^>]*>`,
    "i"
  );
  const match = html.match(pattern1) || html.match(pattern2);
  return match ? decodeEntities(match[1]) : null;
}

if (!fs.existsSync(OUT_DIR)) {
  console.error(`ERROR: Output directory not found at ${OUT_DIR}. Run "pnpm build" first.`);
  process.exit(1);
}

console.log("=== 500tools.online Static Production SEO Audit ===\n");

// 1. Required technical assets
for (const asset of REQUIRED_ASSETS) {
  const full = path.join(OUT_DIR, asset);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    errors.push(`Missing or empty required asset: /${asset}`);
  }
}

// 2. Robots.txt check
const robotsPath = path.join(OUT_DIR, "robots.txt");
if (fs.existsSync(robotsPath)) {
  const robotsTxt = fs.readFileSync(robotsPath, "utf8");
  if (!/^User-Agent:\s*\*\s*$/im.test(robotsTxt) || !/^Allow:\s*\/\s*$/im.test(robotsTxt)) {
    errors.push("robots.txt does not contain 'Allow: /'");
  }
  if (/^Disallow:\s*\/\s*$/m.test(robotsTxt)) {
    errors.push("robots.txt contains 'Disallow: /' in production output");
  }
  if (!robotsTxt.includes(`Sitemap: ${EXPECTED_ORIGIN}/sitemap.xml`)) {
    errors.push(`robots.txt missing expected Sitemap: ${EXPECTED_ORIGIN}/sitemap.xml`);
  }
}

// 3. Manifest check
const manifestPath = path.join(OUT_DIR, "manifest.webmanifest");
if (fs.existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (manifest.name !== "500tools" || manifest.short_name !== "500tools") {
      errors.push(`Manifest name/short_name mismatch: ${manifest.name}`);
    }
    if (manifest.display !== "standalone") {
      errors.push(`Manifest display expected 'standalone', got '${manifest.display}'`);
    }
    for (const icon of manifest.icons ?? []) {
      if (!resolveOutRoute(icon.src)) {
        errors.push(`Manifest icon missing in out/: ${icon.src}`);
      }
    }
  } catch (err) {
    errors.push(`Invalid JSON in manifest.webmanifest: ${err.message}`);
  }
}

// 4. Sitemap check
const sitemapPath = path.join(OUT_DIR, "sitemap.xml");
const sitemapUrls = new Set();
const updated = new Map();
const inventory = [];
const directoryLinks = new Set();
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, "utf8");
  for (const [, entry] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const url = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const date = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date) {
        errors.push(`Invalid sitemap date for ${url}: ${date}`);
      }
      updated.set(url, date);
    }
  }
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (locs.length === 0) {
    errors.push("sitemap.xml contains 0 URLs");
  }
  for (const loc of locs) {
    if (!loc.startsWith(`${EXPECTED_ORIGIN}/`)) {
      errors.push(`Sitemap URL has unexpected origin: ${loc}`);
    }
    if (sitemapUrls.has(loc)) {
      errors.push(`Duplicate URL in sitemap.xml: ${loc}`);
    }
    sitemapUrls.add(loc);
  }
}

const NOT_FOUND_ROUTES = new Set(["/404.html", "/_not-found.html", "/404/", "/_not-found/"]);
const htmlFiles = walkHtmlFiles(OUT_DIR);
const seenTitles = new Map();
const seenDescriptions = new Map();
let indexableCount = 0;
let noindexCount = 0;

for (const file of htmlFiles) {
  const route = fileToRoute(file);
  if (NOT_FOUND_ROUTES.has(route)) {
    continue;
  }

  const html = fs.readFileSync(file, "utf8");

  // Brand leak check (ignore localStorage legacy migration key names inside JS bundles if any, check visible HTML/meta)
  if (/nowcalculate/i.test(html)) {
    const matches = html.match(/nowcalculate/gi) || [];
    errors.push(`Old brand reference ('nowCalculate') found in HTML on ${route} (${matches.length}x)`);
  }

  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1]) : "";
  const description = getMetaContent(html, "name", "description") ?? "";
  const robots = getMetaContent(html, "name", "robots") ?? "";
  const canonicalMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1] : "";
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];

  const googlebot = getMetaContent(html, "name", "googlebot") ?? "";
  const keywords = getMetaContent(html, "name", "keywords") ?? "";
  const isExpectedNoindex = NOINDEX_ROUTES.has(route);
  const hasNoindex = /noindex/i.test(robots);

  if (isExpectedNoindex) {
    noindexCount++;
    if (!hasNoindex || !/noindex/i.test(googlebot)) {
      errors.push(`Utility/dev route ${route} is missing noindex directive`);
    }
    if (sitemapUrls.has(`${EXPECTED_ORIGIN}${route}`)) {
      errors.push(`Noindex route ${route} must not be included in sitemap.xml`);
    }
    continue;
  }

  indexableCount++;
  if (!keywords.trim()) errors.push(`Missing page keywords on ${route}`);
  for (const directive of [robots, googlebot]) {
    const tokens = directive.toLowerCase().split(/,\s*/);
    if (!tokens.includes("index") || !tokens.includes("follow") || tokens.includes("noindex") || tokens.includes("nofollow")) {
      errors.push(`Unexpected crawler directives on ${route}: ${directive}`);
    }
  }
  if (route === "/sitemap/") {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";
    for (const [, href] of main.matchAll(/<a\b[^>]*href="(\/[^"]*)"/g)) {
      directoryLinks.add(new URL(href, EXPECTED_ORIGIN).href);
    }
  }
  if (hasNoindex) {
    errors.push(`Indexable page ${route} has accidental noindex directive: "${robots}"`);
  }

  if (!title) {
    errors.push(`Missing <title> on ${route}`);
  } else {
    if (title.length < 20 || title.length > 65) {
      warnings.push(`Title length (${title.length} chars) outside 20–65 guideline on ${route}: "${title}"`);
    }
    const prev = seenTitles.get(title);
    if (prev) {
      errors.push(`Duplicate title "${title}" on ${route} and ${prev}`);
    } else {
      seenTitles.set(title, route);
    }
  }

  if (!description) {
    errors.push(`Missing meta description on ${route}`);
  } else {
    if (description.length < 70 || description.length > 165) {
      warnings.push(
        `Description length (${description.length} chars) outside 70–165 guideline on ${route}`
      );
    }
    const prev = seenDescriptions.get(description);
    if (prev) {
      errors.push(`Duplicate meta description on ${route} and ${prev}`);
    } else {
      seenDescriptions.set(description, route);
    }
  }

  const expectedCanonical = `${EXPECTED_ORIGIN}${route}`;
  if (!canonical) {
    errors.push(`Missing canonical URL on ${route}`);
  } else if (canonical !== expectedCanonical) {
    errors.push(`Canonical mismatch on ${route}: got "${canonical}", expected "${expectedCanonical}"`);
  }

  if (h1Matches.length !== 1) {
    errors.push(`Expected exactly 1 <h1> on ${route}, found ${h1Matches.length}`);
  }

  // Open Graph & Twitter checks
  const ogTitle = getMetaContent(html, "property", "og:title");
  const ogDesc = getMetaContent(html, "property", "og:description");
  const ogUrl = getMetaContent(html, "property", "og:url");
  const ogImage = getMetaContent(html, "property", "og:image");
  const twitterCard = getMetaContent(html, "name", "twitter:card");

  if (!ogTitle || !ogDesc || !ogUrl || !ogImage) {
    errors.push(`Incomplete Open Graph tags on ${route}`);
  } else if (ogUrl !== expectedCanonical) {
    errors.push(`og:url mismatch on ${route}: got "${ogUrl}", expected "${expectedCanonical}"`);
  }
  if (twitterCard !== "summary_large_image") {
    warnings.push(`twitter:card is "${twitterCard ?? "missing"}" on ${route}`);
  }

  if (ogTitle !== title || ogDesc !== description ||
      getMetaContent(html, "name", "twitter:title") !== title ||
      getMetaContent(html, "name", "twitter:description") !== description ||
      getMetaContent(html, "name", "twitter:image") !== ogImage) {
    errors.push(`Social metadata differs from page metadata on ${route}`);
  }
  const heading = decodeEntities((h1Matches[0]?.[1] ?? "").replace(/<[^>]+>/g, ""));
  const primary = keywords.split(",")[0].trim().toLowerCase();
  if (![title, heading, description].some((field) => field.toLowerCase().includes(primary))) {
    warnings.push(`Review primary keyword relevance on ${route}: ${primary}`);
  }
  inventory.push([canonical, title, heading, description, keywords, robots, googlebot,
    updated.get(canonical) ?? "", ogImage, twitterCard]);

  // JSON-LD validation
  const ldBlocks = [
    ...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
  ];
  if (ldBlocks.length === 0) {
    errors.push(`Missing JSON-LD structured data on ${route}`);
  }
  for (const block of ldBlocks) {
    try {
      const parsed = JSON.parse(block[1]);
      if (!parsed["@context"] || !parsed["@type"]) {
        errors.push(`JSON-LD block missing @context or @type on ${route}`);
      }
      if (parsed.aggregateRating || parsed.review) {
        errors.push(`Disallowed aggregateRating/review found in JSON-LD on ${route}`);
      }
    } catch (err) {
      errors.push(`Invalid JSON-LD on ${route}: ${err.message}`);
    }
  }

  // Internal link verification
  const hrefs = [...html.matchAll(/<a[^>]*\bhref=["'](\/[^"']*)["']/gi)].map((m) => m[1]);
  for (const href of hrefs) {
    if (href.startsWith("/_next/")) continue;
    if (!resolveOutRoute(href)) {
      errors.push(`Broken internal link "${href}" found on ${route}`);
    }
  }

  // Sitemap inclusion check
  if (!sitemapUrls.has(expectedCanonical)) {
    errors.push(`Indexable page ${route} is missing from sitemap.xml`);
  }
}

// 6. Check if sitemap contains any URLs not backed by HTML files
for (const url of sitemapUrls) {
  if (!directoryLinks.has(url)) errors.push(`Missing HTML sitemap link: ${url}`);
  const relPath = url.slice(EXPECTED_ORIGIN.length);
  if (!resolveOutRoute(relPath)) {
    errors.push(`Sitemap URL does not resolve to a built HTML file: ${url}`);
  }
}

if (indexableCount !== sitemapUrls.size) errors.push("Indexable page and sitemap counts differ");
for (const route of NOINDEX_ROUTES) {
  if (directoryLinks.has(EXPECTED_ORIGIN + route)) errors.push(`Utility route linked in sitemap: ${route}`);
}
console.log(`Indexable pages audited : ${indexableCount}`);
console.log(`Noindex routes verified : ${noindexCount}`);
console.log(`Sitemap URLs            : ${sitemapUrls.size}`);
console.log(`Unique titles           : ${seenTitles.size}`);
console.log(`Unique descriptions     : ${seenDescriptions.size}`);
console.log(`Warnings                : ${warnings.length}`);
console.log(`Errors                  : ${errors.length}\n`);

if (warnings.length > 0) {
  console.log("--- Warnings (editorial guidelines) ---");
  for (const w of warnings) {
    console.log(`  [WARN] ${w}`);
  }
  console.log("");
}

if (errors.length > 0) {
  console.log("--- Errors (must fix) ---");
  for (const e of errors) {
    console.log(`  [FAIL] ${e}`);
  }
  process.exit(1);
}

if (process.argv.includes("--csv")) {
  const columns = ["Canonical URL", "Title", "H1", "Meta description", "Keywords", "Robots", "Googlebot", "Sitemap lastmod", "Social image", "Twitter card"];
  const escape = (value) => {
    const safe = /^[=+@-]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const rows = [columns, ...inventory].map((row) => row.map(escape).join(","));
  fs.mkdirSync("build", { recursive: true });
  fs.writeFileSync("build/seo-inventory.csv", "\uFEFF" + rows.join("\r\n") + "\r\n");
  console.log("Saved build/seo-inventory.csv");
}

console.log("PASS: All production SEO checks succeeded.");
