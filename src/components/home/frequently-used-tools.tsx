import { CalculatorCard } from "@/components/shared/calculator-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { CALCULATORS } from "@/data/calculators";
import {
  getCalculatorHref,
  getCardDescription,
  getPublishedCalculators,
} from "@/lib/validation/registry";
import type { CalculatorDefinition } from "@/types/calculator";

const FREQUENTLY_USED_IDS = [
  "age-calculator",
  "percentage-calculator",
  "bmi-calculator",
  "emi-calculator",
  "discount-calculator",
  "scientific-calculator",
  "loan-calculator",
  "compound-interest-calculator",
] as const;

interface FrequentlyUsedToolsProps {
  calculators?: readonly CalculatorDefinition[];
}

export function FrequentlyUsedTools({ calculators = CALCULATORS }: FrequentlyUsedToolsProps) {
  const publishedById = new Map(
    getPublishedCalculators(calculators).map((calc) => [calc.id, calc])
  );

  const tools = FREQUENTLY_USED_IDS.map((id) => publishedById.get(id)).filter(
    (calc): calc is CalculatorDefinition => Boolean(calc)
  );

  if (tools.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <SectionHeading
        as="h2"
        title="Frequently used tools"
        description="Jump straight to everyday math, finance, and health calculators."
      />
      <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 md:gap-2.5">
        {tools.map((calc) => (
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
  );
}
