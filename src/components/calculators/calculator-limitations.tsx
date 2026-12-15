import { EducationSectionIcon } from "@/config/parameter-icons";

interface CalculatorLimitationsProps {
  items: readonly string[];
}

export function CalculatorLimitations({ items }: CalculatorLimitationsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <h2 className="calc-section-heading flex items-center gap-2">
        <EducationSectionIcon id="importantAssumptions" />
        <span>Important assumptions &amp; limitations</span>
      </h2>
      <ul className="list-disc space-y-1.5 pl-5 text-[14px] leading-[1.5] text-[var(--color-text-secondary)]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
