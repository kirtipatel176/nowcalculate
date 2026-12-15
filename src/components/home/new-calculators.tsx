import Link from "next/link";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CALCULATORS } from "@/data/calculators";
import { NAVIGATION_ITEMS } from "@/config/navigation";
import {
  getCalculatorHref,
  getCardDescription,
  getPublishedCalculators,
} from "@/lib/validation/registry";
import type { CalculatorDefinition } from "@/types/calculator";

interface NewCalculatorsProps {
  calculators?: readonly CalculatorDefinition[];
}

export function NewCalculators({ calculators = CALCULATORS }: NewCalculatorsProps) {
  const published = getPublishedCalculators(calculators);
  const flaggedNew = published.filter((calc) => calc.isNew === true);
  const newlyAdded = [...(flaggedNew.length > 0 ? flaggedNew : published)]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 10);

  if (newlyAdded.length === 0) {
    return null;
  }

  const newPagePublished = NAVIGATION_ITEMS.some(
    (item) => item.id === "new" && item.status === "published"
  );

  return (
    <section aria-labelledby="new-calculators-heading" className="py-4 md:py-5">
      <Container>
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <SectionHeading
              id="new-calculators-heading"
              title="Recently added calculators"
              description="Newest calculation tools published on 500tools."
            />
            {newPagePublished ? (
              <Link
                href="/new"
                className="inline-flex min-h-[44px] items-center rounded-[8px] px-2 text-[13.5px] font-medium text-[var(--color-primary)] hover:underline"
              >
                View New Calculators
              </Link>
            ) : null}
          </div>

          <div className="sc-card-grid">
            {newlyAdded.map((calc) => (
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
    </section>
  );
}
