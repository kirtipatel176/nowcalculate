import { Container } from "@/components/shared/container";
import { HeroSearch } from "@/components/home/hero-search";
import { PopularSearches } from "@/components/home/popular-searches";
import { getAvailablePopularSearches } from "@/config/search";
import { CALCULATORS } from "@/data/calculators";
import { getPublishedCalculators } from "@/lib/validation/registry";
import type { CalculatorDefinition } from "@/types/calculator";

interface HeroSectionProps {
  calculators?: readonly CalculatorDefinition[];
}

export function HeroSection({ calculators = CALCULATORS }: HeroSectionProps) {
  const count = getPublishedCalculators(calculators).length;
  const popularSearches = getAvailablePopularSearches(calculators);

  return (
    <section
      aria-labelledby="hero-heading"
      className="bg-[var(--color-bg-page)] py-4 md:py-5 lg:py-6"
    >
      <Container>
        <div className="mx-auto flex max-w-[740px] flex-col items-center text-center">
          <h1 id="hero-heading" className="type-h1">
            Free Online Tools and Calculators
          </h1>
          <p className="mt-1.5 max-w-[580px] text-[13.5px] leading-[1.45] text-[var(--color-text-secondary)] md:mt-2 md:text-[15px]">
            {count > 0 ? <span className="tabular-nums">{count} free</span> : "Free"} calculators
            and unit converters for money, maths, health and study.
          </p>

          <HeroSearch />

          <PopularSearches items={popularSearches} />
        </div>
      </Container>
    </section>
  );
}
