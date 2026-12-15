import { CalculatorCard } from "@/components/shared/calculator-card";
import { EducationSectionIcon } from "@/config/parameter-icons";
import { getCalculatorHref, getCardDescription } from "@/lib/validation/registry";
import type { CalculatorDefinition } from "@/types/calculator";

interface RelatedCalculatorsProps {
  items: readonly CalculatorDefinition[];
}

export function RelatedCalculators({ items }: RelatedCalculatorsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-calcs" className="space-y-2.5">
      <h2 id="related-calcs" className="calc-section-heading flex items-center gap-2">
        <EducationSectionIcon id="relatedCalculators" />
        <span>Related calculators</span>
      </h2>
      <div className="sc-card-grid">
        {items.slice(0, 6).map((item) => (
          <CalculatorCard
            key={item.id}
            compact
            href={getCalculatorHref(item)}
            title={item.name}
            description={getCardDescription(item)}
            icon={item.icon}
            iconColor={item.iconColor}
          />
        ))}
      </div>
    </section>
  );
}
