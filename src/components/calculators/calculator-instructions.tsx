import { EducationSectionIcon } from "@/config/parameter-icons";

interface CalculatorInstructionsProps {
  name: string;
  steps: readonly string[];
}

export function CalculatorInstructions({ name, steps }: CalculatorInstructionsProps) {
  if (steps.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
      <h3 className="calc-subheading flex items-center gap-2">
        <EducationSectionIcon id="howToUse" size={17} />
        <span>How to use the {name}</span>
      </h3>
      <ol className="list-decimal space-y-1.5 pl-5 text-[14px] leading-[1.5] text-[var(--color-text-secondary)]">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
