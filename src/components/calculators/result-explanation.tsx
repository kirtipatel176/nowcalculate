import { EducationSectionIcon } from "@/config/parameter-icons";

interface ResultExplanationProps {
  explanation: string;
}

export function ResultExplanation({ explanation }: ResultExplanationProps) {
  return (
    <div className="space-y-1.5 border-t border-[var(--color-border)] pt-3">
      <h3 className="calc-subheading flex items-center gap-2">
        <EducationSectionIcon id="understandingResults" size={17} />
        <span>Understanding the result</span>
      </h3>
      <p className="calc-body text-[var(--color-text-secondary)]">{explanation}</p>
    </div>
  );
}
