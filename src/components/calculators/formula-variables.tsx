import katex from "katex";
import type { FormulaVariable } from "@/types/calculator";

interface FormulaVariablesProps {
  variables: readonly FormulaVariable[];
}

function renderInlineLatex(symbol: string): string {
  return katex.renderToString(symbol, {
    displayMode: false,
    throwOnError: false,
    strict: "ignore",
    trust: false,
  });
}

export function FormulaVariables({ variables }: FormulaVariablesProps) {
  if (variables.length === 0) {
    return null;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
            <th className="py-1.5 pr-3 font-medium">Variable</th>
            <th className="py-1.5 pr-3 font-medium">Meaning</th>
            {variables.some((v) => v.unit) ? <th className="py-1.5 font-medium">Unit</th> : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {variables.map((variable) => (
            <tr key={variable.symbol} className="min-h-[32px]">
              <td className="py-1.5 pr-3 align-top font-medium text-[var(--color-text-primary)] whitespace-nowrap">
                <span dangerouslySetInnerHTML={{ __html: renderInlineLatex(variable.symbol) }} />
              </td>
              <td className="py-1.5 pr-3 align-top text-[var(--color-text-secondary)]">
                {variable.meaning}
              </td>
              {variables.some((v) => v.unit) ? (
                <td className="py-1.5 align-top text-[var(--color-text-secondary)] whitespace-nowrap">
                  {variable.unit ?? "—"}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
