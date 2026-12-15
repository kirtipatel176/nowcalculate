import Link from "next/link";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CALCULATORS } from "@/data/calculators";
import {
  getCalculatorHref,
  getCardDescription,
  getPublishedCalculators,
} from "@/lib/validation/registry";
import type { CalculatorDefinition } from "@/types/calculator";

interface PopularConvertersProps {
  calculators?: readonly CalculatorDefinition[];
}

export function PopularConverters({ calculators = CALCULATORS }: PopularConvertersProps) {
  const converters = getPublishedCalculators(calculators).filter(
    (calc) => calc.category === "unit-conversion"
  );

  if (converters.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="converters-heading" className="py-4 md:py-5">
      <Container>
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <SectionHeading
              id="converters-heading"
              title="Popular unit converters"
              description="Convert measurements quickly and accurately."
            />
            <Link
              href="/converters"
              className="inline-flex min-h-[44px] items-center rounded-[8px] px-2 text-[13.5px] font-medium text-[var(--color-primary)] hover:underline"
            >
              View All Converters
            </Link>
          </div>

          <div className="sc-card-grid">
            {converters.slice(0, 12).map((conv) => (
              <CalculatorCard
                key={conv.id}
                href={getCalculatorHref(conv)}
                title={conv.name}
                description={getCardDescription(conv)}
                icon={conv.icon}
                iconColor={conv.iconColor}
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
