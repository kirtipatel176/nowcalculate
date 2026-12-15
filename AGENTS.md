# nowCalculate — Permanent Project Instructions (`AGENTS.md`)

All coding agents must read and follow these instructions before modifying any file in this repository.

## 1. Project Architecture

- **Static-First Next.js App Router** (`output: "export"`) targeting Cloudflare Pages and CDN delivery.
- **Server Components by default**: Use React Server Components for static content and metadata; add `"use client"` only where browser interaction is required (e.g., calculator inputs, clipboard copy, search).
- **Modular separation**:
  - `src/data/` — Static TypeScript/JSON registries (`calculators.ts`, `categories.ts`, `countries.ts`). Metadata is strictly separated from calculation logic.
  - `src/calculators/` — Pure, browser-executable calculation engines organized by domain (`core`, `mathematics`, `finance`, `health`, `converters`).
  - `src/components/shared/` — Reusable, accessible UI primitives.
  - `src/config/` — Brand, design tokens (`design.ts`), icon registry (`icons.ts`), and site/SEO config (`site.ts`).
  - `src/lib/` — SEO metadata/JSON-LD utilities, Zod registry validation, numeric validation, and number formatting.

## 2. Approved Technology Stack

- **Core**: Next.js (App Router, static export), React 19, TypeScript (`strict: true`), Tailwind CSS v4, Lucide React, locally bundled `geist` font (`GeistSans`, `GeistMono`), `pnpm`.
- **Validation & Utilities**: `zod`, `clsx`, `tailwind-merge`, `class-variance-authority`.
- **Calculation Libraries** (install only when implementing their respective calculators): `mathjs`, `decimal.js`, `date-fns`, `katex`, `fuse.js`, `recharts`.
- **Testing & Quality**: Vitest, React Testing Library, Playwright, ESLint, Prettier.

## 3. Database-Free Restrictions

- **Never** require or introduce a database or traditional backend: no PostgreSQL, MongoDB, MySQL, SQLite, Redis, Firebase, Supabase, Prisma, Express.js, NestJS, FastAPI, authentication services, user registration, or AI APIs.
- All standard calculations must execute locally in the browser.

## 4. Privacy & Security Requirements

- Never persist or transmit personal financial inputs, medical inputs, or sensitive calculation results.
- `localStorage` may be used **only** for non-sensitive preferences, favorite calculator IDs, and recently visited calculator IDs.
- **Never** use `eval`, `new Function`, or unsafe dynamic JavaScript execution for calculator expressions.
- Validate all numeric and registry inputs cleanly. Never expose secrets in client bundles.
- Maintain static security headers in `public/_headers`.

## 5. Apple-Inspired Design Standards

- **Brand**: `nowCalculate` (exact capitalization; dark `#20212B` for `now`, royal blue `#2563EB` for `Calculate`, white calculator SVG inside `#2563EB` square).
- **Light appearance only** in Phase 01 (do not introduce dark mode unless explicitly scheduled).
- **Typography**: `-apple-system, BlinkMacSystemFont, "Geist", "Segoe UI", sans-serif` with `tabular-nums` on all numeric/financial/calculator outputs.
- **Colors**: Use centralized CSS variables in `src/app/globals.css` and `src/config/design.ts`. Never hardcode random shades.
- **Icons**: `52 × 52px` container, `10px` radius, `28px` white Lucide icon (`strokeWidth={2}`), solid background color, no gradients, no shadows, no emojis. Import only used icons.

## 6. Anti-AI-Slop Rules

Never introduce: AI-generated illustrations, decorative gradients, glassmorphism, glowing backgrounds, floating decorative shapes, excessive shadows, oversized hero sections, unnecessary badges, fake testimonials, fake statistics, emoji navigation, generic AI marketing copy, excessively rounded components, or decorative animations.

## 7. Reusable Component & Accessibility Requirements

- Keep shared primitives in `src/components/shared/`.
- Entire `CalculatorCard` and `CategoryCard` must be a single `<Link>` with **no** nested clickable elements.
- Minimum `44px` touch targets for interactive controls, visible `:focus-visible` outlines, `prefers-reduced-motion` support, and proper `label` / `aria-invalid` / `aria-describedby` / `role="alert"` semantics.

## 8. SEO Requirements

- Configurable `NEXT_PUBLIC_SITE_URL` in `src/config/site.ts` (never invent a production domain).
- Never index development previews (`/design-system`) or `draft` calculators.
- Only `status: "published"` calculators appear in `sitemap.ts`, navigation, and search.
- Never fabricate reviews, ratings, or keyword-stuffed structured data.

## 9. Testing Standards

- Maintain unit tests (`tests/unit/`) for registries, duplicate slug/ID detection, icon mapping, numeric validation, formatting, SEO helpers, and UI components.
- Maintain Playwright E2E tests (`tests/e2e/`) verifying zero horizontal overflow across `320px`, `375px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, and `1920px`.
- Fix errors rather than suppressing them. Never use `any`, `@ts-ignore`, or disabled lint rules to bypass errors.

## 10. Agent Skill Responsibilities

Workspace skills live in `.agents/skills/` (never exposed in `public/` or `src/`):
- **SEO (`seo`, `seo-technical`, `seo-schema`, `seo-sitemap`, `seo-page`, `seo-hreflang`)**: Technical SEO, metadata, sitemaps, structured data.
- **Design (`apple-design`, `frontend-design`)**: HIG-aligned typography, layout, restraint, anti-slop review.
- **Engineering (`tdd`, `improve-codebase-architecture`, `domain-modeling`, `diagnosing-bugs`, `typescript-patterns`, `react-patterns`)**: Strict typing, deep modules, red-green-refactor testing.
- **Quality & Security (`security-review`, `verification-loop`, `frontend-a11y`, `e2e-testing`, `webapp-testing`, `plan-orchestrate`)**: Security audits, WCAG AA accessibility, Playwright verification.

## 11. Current Development Phase

- **Completed**: Phase 01 (Foundation, Design System, Registries, SEO), Phase 02 (Header, Desktop Mega Menus, Mobile Navigation Drawer, Universal Search Foundation, Browser Storage), Phase 03 (Homepage Hero, Shared Universal Search Engine & Ranking, Autocomplete, `/search` Results Page), & Complete Homepage (Phases 04–10: Decimal.js Basic Calculator, 12 Core Calculators, 8 Bidirectional Unit Converters, 32-Category Master Registry, Recently Used, Popular Calculators with Category Tabs, Formulas & Guides, FAQ Accordion, Complete Footer, Legal/Supporting Pages, and Verification).
- **Next**: Domain expansion (additional calculators across the remaining 22+ categories, localized country tax calculators, and KaTeX formula rendering where needed).

## 12. Definition of Done

A task is complete only when:
1. `pnpm typecheck` passes with zero errors.
2. `pnpm lint` passes with zero errors.
3. `pnpm test` passes all unit tests.
4. `pnpm build` produces a clean static export in `out/`.
5. `pnpm test:e2e` passes across required viewports.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
