import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { getPublishedFormulas } from "@/data/formulas";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Formulas and Calculation Guides | 500tools",
  description:
    "Reference mathematical and financial formulas with clear variable definitions and worked examples.",
  path: "/formulas",
});

export default function FormulasPage() {
  const formulas = getPublishedFormulas();

  return (
    <main id="main-content" className="py-8 md:py-10">
      <JsonLd
        data={buildWebPageJsonLd({
          type: "CollectionPage",
          name: "Formulas and Calculation Guides",
          description:
            "Reference mathematical and financial formulas with clear variable definitions and worked examples.",
          path: "/formulas",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Formulas", path: "/formulas" },
        ])}
      />
      <Container>
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="type-h1">Formulas and Calculation Guides</h1>
            <p className="type-body max-w-2xl text-[var(--color-text-secondary)]">
              Documented equations, variable definitions, and worked examples behind core
              calculators.
            </p>
          </div>

          <div className="sc-card-grid">
            {formulas.map((guide) => (
              <CalculatorCard
                key={guide.id}
                href={`/formulas/${guide.slug}`}
                title={guide.title}
                description={guide.shortDescription}
                icon={guide.icon}
                iconColor={guide.iconColor}
              />
            ))}
          </div>
        </div>
      </Container>
    </main>
  );
}
