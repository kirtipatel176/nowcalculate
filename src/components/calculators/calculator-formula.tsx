import "katex/dist/katex.min.css";
import katex from "katex";
import { FormulaVariables } from "@/components/calculators/formula-variables";
import { EducationSectionIcon } from "@/config/parameter-icons";
import type { FormulaSpec } from "@/types/calculator";

interface CalculatorFormulaProps {
  formula: FormulaSpec;
  secondaryFormula?: FormulaSpec;
}

function renderDisplayLatex(spec: FormulaSpec): string {
  return katex.renderToString(spec.latex, {
    output: spec.nativeMath ? "mathml" : "htmlAndMathml",
    displayMode: true,
    throwOnError: false,
    strict: "ignore",
    trust: false,
  });
}

function FormulaBlock({ spec }: { spec: FormulaSpec }) {
  return (
    <div className="space-y-2.5">
      {spec.title ? <h3 className="calc-subheading">{spec.title}</h3> : null}

      <div className="calc-formula-math overflow-x-auto rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] px-3 py-2.5">
        <div
          className={spec.nativeMath ? "native-formula" : undefined}
          role="group"
          aria-label={spec.title ?? "Mathematical formula"}
          dangerouslySetInnerHTML={{ __html: renderDisplayLatex(spec) }}
        />
      </div>

      <p className="calc-body text-[var(--color-text-secondary)]">{spec.explanation}</p>

      <FormulaVariables variables={spec.variables} />

      {spec.assumptions ? <p className="calc-description">{spec.assumptions}</p> : null}
    </div>
  );
}

export function CalculatorFormula({ formula, secondaryFormula }: CalculatorFormulaProps) {
  return (
    <div id="formula" className="scroll-mt-20 space-y-4">
      <h2 className="calc-section-heading flex items-center gap-2">
        <EducationSectionIcon id="formula" />
        <span>Formula &amp; variables</span>
      </h2>
      <FormulaBlock spec={formula} />
      {secondaryFormula ? (
        <div className="border-t border-[var(--color-border)] pt-3">
          <FormulaBlock spec={secondaryFormula} />
        </div>
      ) : null}
    </div>
  );
}
