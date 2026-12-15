import Link from "next/link";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { getPublishedFormulas } from "@/data/formulas";
import type { FormulaGuideDefinition } from "@/types/calculator";

interface FormulaResourcesProps {
  formulas?: readonly FormulaGuideDefinition[];
}

export function FormulaResources({ formulas }: FormulaResourcesProps) {
  const published = formulas
    ? formulas.filter((item) => item.status === "published")
    : getPublishedFormulas();

  if (published.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="formulas-heading" className="py-4 md:py-5">
      <Container>
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <SectionHeading
              id="formulas-heading"
              title="Formulas and calculation guides"
              description="Clear equations, variable definitions, and worked examples."
            />
            <Link
              href="/formulas"
              className="inline-flex min-h-[44px] items-center rounded-[8px] px-2 text-[13.5px] font-medium text-[var(--color-primary)] hover:underline"
            >
              View All Formulas
            </Link>
          </div>

          <div className="sc-card-grid">
            {published.slice(0, 8).map((guide) => (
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
    </section>
  );
}
