# 500tools Architecture

## Overview

`500tools` is a static-first, privacy-first global calculator platform built with Next.js App Router (`output: "export"`) and deployed as static assets (HTML, CSS, JS, SVG) to Cloudflare Pages / CDN.

## Core Principles

1. **Zero Database / Zero Backend**: All calculator definitions, categories, and country rules live in static TypeScript/JSON modules under `src/data/`.
2. **Local Browser Execution**: Every calculation runs deterministically in the browser. Personal financial or medical inputs are never persisted or transmitted.
3. **Metadata vs. Engine Separation**: `src/data/calculators.ts` stores lightweight metadata for search, cards, and sitemaps. Calculation engines live in `src/calculators/` and are loaded only on their respective routes so the homepage bundle remains minimal even at 5,000+ calculators.
4. **Publication Gating**: Only entries with `status: "published"` are surfaced in `src/app/sitemap.ts`, navigation, and search results.
