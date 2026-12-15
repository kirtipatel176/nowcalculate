# 500tools Design System

## Color Tokens

Defined in `src/app/globals.css` and `src/config/design.ts` (light mode only in Phase 01):

| Token | CSS Variable | Hex |
|---|---|---|
| Primary | `--color-primary` | `#2563EB` |
| Primary Hover | `--color-primary-hover` | `#1D4ED8` |
| Page Background | `--color-bg-page` | `#F4F5FA` |
| Card Surface | `--color-surface` | `#FFFFFF` |
| Primary Text | `--color-text-primary` | `#20212B` |
| Secondary Text | `--color-text-secondary` | `#626575` |
| Border | `--color-border` | `#D6D8E2` |
| Selected Background | `--color-selected-bg` | `#EAF1FF` |
| Deep Navy | `--color-navy` | `#14213D` |
| Error | `--color-error` | `#DC2626` |
| Success | `--color-success` | `#15803D` |
| Warning | `--color-warning` | `#B45309` |
| Disabled | `--color-disabled` | `#94A3B8` |

## Typography

Font stack: `-apple-system, BlinkMacSystemFont, var(--font-geist-sans), "Geist", "Segoe UI", sans-serif` (locally bundled via the `geist` package). Tabular numerals (`font-variant-numeric: tabular-nums`) are enforced on inputs and results.

## Category Icon System

18 typed Lucide icons in `src/config/icons.ts` rendered inside `52 × 52px` (`10px` radius) solid-colored containers with `28px` white `2px`-stroke icons.
