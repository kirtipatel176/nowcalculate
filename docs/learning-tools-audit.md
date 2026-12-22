# 500tools education and everyday utilities

Production export audit • 22 December 2026 • Local workspace based on `c06333f`

## Scope and release assessment

**PASS** for the static build, automated functional checks and SEO validation. The existing registry contained 54 published tools. The ten additions bring the verified total to **64**, including eight converters. The numbers 61–70 in the brief identify the requested features. They do not match the starting registry count.

The latest shared design and homepage category tabs were retained by request. Math, Education and Everyday expose the new cards. The site keeps its existing light theme and compact solid Lucide icons under both operating system preferences. Desktop and mobile follow the existing shared page layout, including the mobile description below the workspace.

## New routes and functional evidence

Each route below has one canonical page on [500tools.online](https://500tools.online/). The new Everyday category also generates `/calculators/everyday/`. The URLs describe the local export. Live deployment was not tested.

| Tool | Route | Checked behavior | Result |
|---|---|---|---|
| Online Timer | `/tools/online-timer/` | 60, 90 and 3,600 seconds, pause, resume, missed deadline, one chime, silent repeat and Pomodoro transitions | PASS |
| Graphing Calculator | `/calculators/mathematics/graphing-calculator/` | x² at 3, 2x + 3 at 4, implicit products, degree mode, undefined domains, gaps at sampled and offset poles, table, keyboard pan, zoom and PNG download | PASS |
| Online Stopwatch | `/tools/online-stopwatch/` | 10 and 15 second laps, 25 second total, 12.5 second average, paused time excluded, shortcuts, reset and CSV download | PASS |
| Coin Flip | `/tools/coin-flip/` | All batch sizes, rapid flips, counts and percentages, custom labels, reduced motion and reset | PASS |
| Random Number Generator | `/tools/random-number-generator/` | Single-value range, negative bounds, ten unique draws, impossible requests, ordering, clear and CSV download | PASS |
| Factor Calculator | `/calculators/mathematics/factor-calculator/` | Six divisors and three pairs for 12, nine divisors for 36, one, zero, upper bound and invalid values | PASS |
| GCF Calculator | `/calculators/mathematics/gcf-calculator/` | HCF and GCD aliases, 24/36/60, coprime, signed, zero and all-zero cases | PASS |
| LCM Calculator | `/calculators/mathematics/lcm-calculator/` | 4/6/8, signed and zero cases, no positive list for zero, exact products above safe integer precision | PASS |
| Word Counter | `/tools/word-counter/` | Hello world gives 2 words, 11 characters and 10 excluding spaces. English, Hindi, Gujarati, emoji, fallback, 6,400-word paste, undo, clipboard, TXT download, target, fullscreen and reload tested | PASS |
| Prime Number Checker | `/calculators/mathematics/prime-number-checker/` | Small primes and composites, zero and one, negative, decimal and classroom boundary cases | PASS |

## Quality gates

| Check | Result | Evidence |
|---|---|---|
| TypeScript and ESLint | PASS | `pnpm typecheck` and `pnpm lint` exited cleanly |
| Unit and integration tests | PASS | `pnpm test --coverage --maxWorkers=2` passed 223 tests across 24 files. Project engine coverage was 81.46% of lines and 72.93% of branches |
| Static export | PASS | `pnpm build` generated 118 static outputs in `out/`. Build count includes non-indexable resources |
| Browser and regression suite | PASS | `pnpm test:e2e --workers=3` passed 380 Chromium tests, including 21 new tests. The new suite checks page and console errors |
| Mobile and tablet | PASS | Tested all ten workspaces at 320, 360, 375, 390, 412, 430 and 768 CSS pixels |
| Desktop | PASS | Tested 1024, 1280, 1440 and 1920 CSS pixels. Checked reflow at 200% CSS zoom on a 1280px viewport |
| Automated accessibility | PASS | Workspace bounds, overlap, touch targets, focus, reduced motion and timer semantics checked. Axe scanned both system preferences at 390px and expanded panels after interactions. No outstanding reported violations in these scans |
| Privacy | PASS | Word Counter test checked a unique marker against observed request URLs, payloads, local and session storage, then reloaded with an empty editor. Long passages use a local worker with a synchronous fallback |
| Duplicates and discoverability | PASS | Verified unique published IDs, slugs, names, paths, titles and descriptions. Tested each new name and alias against the shared search engine, related IDs and category links. HCF and GCD use one GCF route |
| Sitemap and internal links | PASS | `pnpm seo:audit --csv` reported 109 unique indexable URLs, four noindex routes, zero errors and zero warnings. XML and HTML indexes agree. Corrected the converter category link in both menus |
| Metadata and robots | PASS | Compared all ten exported titles and descriptions with the supplied drafts. Verified H1, canonical trailing slash, keyword metadata, social cards, BreadcrumbList, WebApplication and KaTeX math. Existing production robots rules allow crawling and reference `https://500tools.online/sitemap.xml` |

## Performance and open checks

Lighthouse 12.8.2 ran on the local production export served with Brotli compression, using simulated mobile throttling, 150 ms RTT, 1,638.4 kbps throughput and 4× CPU slowdown. Scores are individual lab runs. LCP is shown in seconds. CLS is unitless. The target is 95 in each Lighthouse category, LCP at most 2.5 seconds and CLS at most 0.1.

| Tool | Performance | Accessibility | SEO | LCP | CLS | LCP target | Interaction (ms) |
|---|---|---|---|---|---|---|---|
| online-timer | 97 | 100 | 100 | 2.519 | 0 | FAIL | 144 |
| graphing-calculator | 98 | 100 | 100 | 2.469 | 0 | PASS | 24 |
| online-stopwatch | 99 | 100 | 100 | 2.251 | 0 | PASS | 16 |
| coin-flip | 98 | 100 | 100 | 2.402 | 0 | PASS | 16 |
| random-number-generator | 98 | 100 | 100 | 2.402 | 0 | PASS | 16 |
| factor-calculator | 98 | 100 | 100 | 2.401 | 0 | PASS | 16 |
| gcf-calculator | 98 | 100 | 100 | 2.402 | 0 | PASS | 16 |
| lcm-calculator | 98 | 100 | 100 | 2.449 | 0 | PASS | 16 |
| word-counter | 98 | 100 | 100 | 2.401 | 0 | PASS | 208 |
| prime-number-checker | 98 | 100 | 100 | 2.402 | 0 | PASS | 16 |

**PASS** for all three Lighthouse score targets and CLS on all ten pages. **FAIL** for the timer LCP target in this run. Nine pages met that target.

The interaction column uses the longest captured Chromium Event Timing sample from a separate scripted 390px run with a 16 ms reporting threshold. The timer started with sound on. The editor received a 6,400-word multilingual clipboard paste. **FAIL** for the 200 ms lab interaction budget on that paste. Three further paste runs measured 216, 200 and 200 ms. Timer interactions took 144, 16 and 16 ms on repeat. **NOT TESTED** for field INP, real-user LCP and CLS, which require production traffic. The local results do not establish a field percentile.

The export splits unrelated calculator code, loads the search dialog on demand, avoids unnecessary font preloads and uses KaTeX-generated MathML for the new formulas. The timer derives time from its deadline. The stopwatch reads a monotonic browser clock. Graph evaluation is bounded to six expressions, 160 characters and 80 tokens per expression. Sampling is approximate and can miss features between samples. The editor accepts 50,000 UTF-16 units.

**NOT TESTED** for physical device suspension, OS notification delivery, audio on individual devices, actual mobile keyboards, browser toolbar zoom, manual screen-reader use, live ad placement, long-duration heap profiling, Safari and Firefox. The browser suite tests simulated elapsed time and a mocked opt-in ad request. A full WCAG conformance determination and live CDN verification remain open.

## Dependencies and change inventory

No dependencies added. Existing project tooling and locally available Lighthouse and axe were used. Vitest emitted a configuration compatibility warning for a future Vite release. The generated SEO inventory is in `build/seo-inventory.csv`. Separate advertising, publisher and legal edits appeared in the shared workspace and were excluded from this inventory. The layout and preference utilities contain overlapping work. This phase did not edit `ads.txt`, publish a deployment or push a commit.

### Created

```text
docs/learning-tools-audit.md
src/app/learning.css
src/app/tools/[slug]/page.tsx
src/calculators/education/writing.ts
src/calculators/mathematics/classroom.ts
src/calculators/mathematics/graph.ts
src/calculators/utilities/clocks.ts
src/calculators/utilities/random.ts
src/components/calculators/tool-detail.tsx
src/components/tools/clocks.tsx
src/components/tools/controls.tsx
src/components/tools/graph.tsx
src/components/tools/integers.tsx
src/components/tools/random.tsx
src/components/tools/writing.tsx
src/components/tools/writing.worker.ts
src/data/learning-guides.ts
src/data/learning-tools.ts
src/hooks/use-hydrated.ts
src/lib/published-tools.ts
tests/e2e/learning.spec.ts
tests/unit/learning.test.ts
```

### Modified in the shared workspace

```text
docs/seo-guidelines.md
src/app/calculators/[category]/[slug]/page.tsx
src/app/calculators/[category]/page.tsx
src/app/globals.css
src/app/layout.tsx
src/components/calculators/calculator-formula.tsx
src/components/calculators/calculator-page-layout.tsx
src/components/calculators/calculator-renderer.tsx
src/components/calculators/calculator-workspace.tsx
src/components/calculators/favorite-button.tsx
src/components/home/hero-section.tsx
src/components/home/popular-calculators.tsx
src/components/layout/desktop-navigation.tsx
src/components/layout/header-actions.tsx
src/components/layout/mega-menu/calculator-menu.tsx
src/components/layout/mega-menu/category-menu.tsx
src/components/layout/mobile-navigation.tsx
src/components/layout/site-footer.tsx
src/components/layout/site-header.tsx
src/components/shared/numeric-input.tsx
src/config/icons.ts
src/config/navigation.ts
src/config/search.ts
src/data/calculator-education.ts
src/data/calculators.ts
src/data/categories.ts
src/lib/search/search-index.ts
src/lib/storage/browser-storage.ts
src/lib/validation/registry.ts
src/types/calculator.ts
tests/e2e/calculator-pages.spec.ts
tests/e2e/hero-search.spec.ts
tests/unit/calculator-pages.test.tsx
tests/unit/hero-search.test.tsx
tests/unit/registry.test.ts
tests/unit/seo.test.ts
tests/unit/storage.test.ts
```
