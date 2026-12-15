import { EducationSectionIcon } from "@/config/parameter-icons";
import type { WorkedExampleSpec } from "@/types/calculator";

interface WorkedExampleProps {
  examples: readonly WorkedExampleSpec[];
}

export function WorkedExample({ examples }: WorkedExampleProps) {
  if (examples.length === 0) {
    return null;
  }

  return (
    <div id="examples" className="scroll-mt-20 space-y-3">
      <h2 className="calc-section-heading flex items-center gap-2">
        <EducationSectionIcon id="workedExample" />
        <span>{examples.length > 1 ? "Worked examples" : "Worked example"}</span>
      </h2>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {examples.map((example) => (
          <div
            key={example.title}
            className="space-y-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3"
          >
            <div>
              <h3 className="calc-subheading">{example.title}</h3>
              <p className="calc-description mt-0.5">{example.inputsSummary}</p>
            </div>
            <ul className="space-y-1 text-[13px] leading-[1.45] text-[var(--color-text-secondary)]">
              {example.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
            <p className="text-[13px] font-semibold text-[var(--color-text-primary)] tabular-nums">
              Answer: {example.answer}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
