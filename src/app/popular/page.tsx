import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { CALCULATORS } from "@/data/calculators";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";
import {
  getCalculatorHref,
  getCardDescription,
  getPopularPublishedCalculators,
} from "@/lib/validation/registry";

export const metadata: Metadata = buildPageMetadata({
  title: "Popular Calculators | 500tools",
  description:
    "Quick access to commonly used finance, math, health, fitness, education, and everyday calculators.",
  path: "/popular",
});

export default function PopularCalculatorsPage() {
  const popular = getPopularPublishedCalculators(CALCULATORS);

  return (
    <main id="main-content" className="py-5 md:py-7">
      <JsonLd
        data={buildWebPageJsonLd({
          type: "CollectionPage",
          name: "Popular Calculators",
          description:
            "Quick access to commonly used finance, math, health, fitness, education, and everyday calculators.",
          path: "/popular",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Popular Calculators", path: "/popular" },
        ])}
      />
      <Container>
        <div className="space-y-5">
          <div className="space-y-1">
            <h1 className="calc-page-title">Popular Calculators</h1>
            <p className="max-w-2xl text-[13.5px] text-[var(--color-text-secondary)] md:text-[14px]">
              Featured calculators for everyday math, finance, health, and measurements.
            </p>
          </div>

          <div className="sc-card-grid">
            {popular.map((calc) => (
              <CalculatorCard
                key={calc.id}
                href={getCalculatorHref(calc)}
                title={calc.name}
                description={getCardDescription(calc)}
                icon={calc.icon}
                iconColor={calc.iconColor}
              />
            ))}
          </div>
        </div>
      </Container>
    </main>
  );
}
