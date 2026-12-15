import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { DesignSystemInteractivePreview } from "@/components/home/design-system-interactive-preview";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { CategoryCard } from "@/components/shared/category-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ToolIcon } from "@/components/shared/tool-icon";
import { DESIGN_TOKENS } from "@/config/design";
import { TOOL_ICON_IDS, TOOL_ICON_REGISTRY } from "@/config/icons";
import { SAMPLE_CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getCalculatorHref } from "@/lib/validation/registry";

export const metadata: Metadata = buildPageMetadata({
  title: "Design System Preview — 500tools",
  description:
    "Development-only design system preview for 500tools tokens, typography, icons, cards, and inputs.",
  path: "/design-system",
  noIndex: true,
});

const COLOR_TOKEN_LIST = [
  { name: "Primary", hex: DESIGN_TOKENS.colors.primary, token: "--color-primary" },
  { name: "Primary Hover", hex: DESIGN_TOKENS.colors.primaryHover, token: "--color-primary-hover" },
  { name: "Page Background", hex: DESIGN_TOKENS.colors.pageBackground, token: "--color-bg-page" },
  { name: "Card Surface", hex: DESIGN_TOKENS.colors.cardSurface, token: "--color-surface" },
  { name: "Primary Text", hex: DESIGN_TOKENS.colors.primaryText, token: "--color-text-primary" },
  {
    name: "Secondary Text",
    hex: DESIGN_TOKENS.colors.secondaryText,
    token: "--color-text-secondary",
  },
  { name: "Border", hex: DESIGN_TOKENS.colors.border, token: "--color-border" },
  {
    name: "Selected Background",
    hex: DESIGN_TOKENS.colors.selectedBackground,
    token: "--color-selected-bg",
  },
  { name: "Deep Navy", hex: DESIGN_TOKENS.colors.deepNavy, token: "--color-navy" },
  { name: "Error", hex: DESIGN_TOKENS.colors.error, token: "--color-error" },
  { name: "Success", hex: DESIGN_TOKENS.colors.success, token: "--color-success" },
  { name: "Warning", hex: DESIGN_TOKENS.colors.warning, token: "--color-warning" },
  { name: "Disabled", hex: DESIGN_TOKENS.colors.disabled, token: "--color-disabled" },
  {
    name: "Light Red Background",
    hex: DESIGN_TOKENS.colors.lightRedBackground,
    token: "--color-error-light",
  },
] as const;

export default function DesignSystemPage() {
  return (
    <main id="main-content" className="py-8 md:py-10">
      <Container>
        <div className="space-y-10">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-6">
            <div className="space-y-2">
              <p className="type-description font-medium">Development-Only Preview (noindex)</p>
              <h1 className="type-h1">500tools Design System</h1>
            </div>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              Back to Foundation
            </Link>
          </header>

          {/* Brand Logo */}
          <section aria-labelledby="ds-brand" className="space-y-4">
            <SectionHeading
              id="ds-brand"
              title="Brand Identity"
              description="Desktop full lockup and compact mobile icon variant."
            />
            <div className="flex flex-wrap items-center gap-6 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <div className="space-y-2">
                <p className="type-description">Desktop Lockup</p>
                <BrandLogo variant="full" />
              </div>
              <div className="space-y-2">
                <p className="type-description">Compact Mobile Icon</p>
                <BrandLogo variant="compact" />
              </div>
            </div>
          </section>

          {/* Typography */}
          <section aria-labelledby="ds-typography" className="space-y-4">
            <SectionHeading
              id="ds-typography"
              title="Apple-Inspired Typography"
              description="System font stack with locally bundled Geist fallback and tabular numerals."
            />
            <div className="space-y-4 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <div>
                <p className="type-description">H1 — 40px / 28px (600)</p>
                <p className="type-h1">Financial & Scientific Calculators</p>
              </div>
              <div>
                <p className="type-description">H2 — 24px / 22px (600)</p>
                <p className="type-h2">Popular Categories</p>
              </div>
              <div>
                <p className="type-description">H3 — 20px / 18px (600)</p>
                <p className="type-h3">Monthly Repayment Breakdown</p>
              </div>
              <div>
                <p className="type-description">Card Title — 17px / 16px (600)</p>
                <p className="type-card-title">Equated Monthly Installment Calculator</p>
              </div>
              <div>
                <p className="type-description">Body — 15px / 14px (400)</p>
                <p className="type-body">
                  All calculations execute locally in your browser without transmitting sensitive
                  inputs.
                </p>
              </div>
              <div>
                <p className="type-description">Description — 14px / 13px (400)</p>
                <p className="type-description">
                  Secondary guidance and concise card summaries maintain clear contrast.
                </p>
              </div>
              <div>
                <p className="type-description">Navigation — 15px / 14px (500)</p>
                <p className="type-nav">Calculators · Converters · Formulas</p>
              </div>
              <div>
                <p className="type-description">
                  Calculator Result — 40px / 36px (500, tabular-nums)
                </p>
                <p className="type-result">1,428.57</p>
              </div>
            </div>
          </section>

          {/* Color Tokens */}
          <section aria-labelledby="ds-colors" className="space-y-4">
            <SectionHeading
              id="ds-colors"
              title="Semantic Color Tokens"
              description="Centralized light-mode palette defined via CSS custom properties."
            />
            <div className="sc-card-grid">
              {COLOR_TOKEN_LIST.map((item) => (
                <div
                  key={item.token}
                  className="flex items-center gap-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: item.hex }}
                    className="h-10 w-10 shrink-0 rounded-[8px] border border-[var(--color-border)]"
                  />
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[var(--color-text-primary)]">
                      {item.name}
                    </p>
                    <p className="text-[12px] text-[var(--color-text-secondary)] font-mono">
                      {item.hex}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Category Icons */}
          <section aria-labelledby="ds-icons" className="space-y-4">
            <SectionHeading
              id="ds-icons"
              title="Category Icon System"
              description="52 × 52px solid containers with 10px radius and 28px white Lucide icons."
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {TOOL_ICON_IDS.map((iconId) => {
                const entry = TOOL_ICON_REGISTRY[iconId];
                return (
                  <div
                    key={iconId}
                    className="flex flex-col items-center gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-center"
                  >
                    <ToolIcon icon={iconId} />
                    <span className="text-[13px] font-medium text-[var(--color-text-primary)]">
                      {entry.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Calculator Cards */}
          <section aria-labelledby="ds-calc-cards" className="space-y-4">
            <SectionHeading
              id="ds-calc-cards"
              title="Calculator Card Grid"
              description="Responsive 4-column desktop, 2-column tablet, and 1-column mobile layout."
            />
            <div className="sc-card-grid">
              {SAMPLE_CALCULATORS.map((calc, index) => (
                <CalculatorCard
                  key={calc.id}
                  href={getCalculatorHref(calc)}
                  title={calc.name}
                  description={calc.shortDescription}
                  icon={calc.icon}
                  iconColor={calc.iconColor}
                  showIndicator={index % 2 === 1}
                />
              ))}
            </div>
          </section>

          {/* Category Cards */}
          <section aria-labelledby="ds-cat-cards" className="space-y-4">
            <SectionHeading
              id="ds-cat-cards"
              title="Category Card Grid"
              description="Category navigation cards sharing the horizontal card specification."
            />
            <div className="sc-card-grid">
              {CATEGORIES.slice(0, 8).map((category) => (
                <CategoryCard
                  key={category.slug}
                  href={`${category.routePrefix}/${category.slug}`}
                  title={category.name}
                  description={category.shortDescription}
                  icon={category.icon}
                  iconColor={category.iconColor}
                />
              ))}
            </div>
          </section>

          {/* Interactive Inputs, Buttons, and Results */}
          <section aria-labelledby="ds-interactive" className="space-y-4">
            <SectionHeading
              id="ds-interactive"
              title="Inputs, Buttons, and Result Displays"
              description="Interactive validation, accessible labels, copy actions, and feedback states."
            />
            <div className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 md:p-6">
              <DesignSystemInteractivePreview />
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}
