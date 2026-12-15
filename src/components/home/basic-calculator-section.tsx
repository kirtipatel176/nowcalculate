import { BasicCalculator } from "@/components/calculators/basic/basic-calculator";
import { FrequentlyUsedTools } from "@/components/home/frequently-used-tools";
import { Container } from "@/components/shared/container";
import type { CalculatorDefinition } from "@/types/calculator";

interface BasicCalculatorSectionProps {
  calculators?: readonly CalculatorDefinition[];
}

export function BasicCalculatorSection({ calculators }: BasicCalculatorSectionProps) {
  return (
    <section aria-label="Basic calculator and frequently used tools" className="py-3 md:py-4">
      <Container>
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <BasicCalculator />
          </div>
          <div className="lg:col-span-7">
            <FrequentlyUsedTools calculators={calculators} />
          </div>
        </div>
      </Container>
    </section>
  );
}
