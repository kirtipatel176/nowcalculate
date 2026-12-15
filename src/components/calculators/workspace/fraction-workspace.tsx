"use client";

import { useState } from "react";
import { Divide } from "lucide-react";
import {
  calculateFractionBinary,
  decimalStringToFraction,
  formatFractionResult,
  parseMixedFractionInput,
  type FractionOp,
} from "@/calculators/mathematics/fraction";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatNumber } from "@/lib/formatting/number";
import type { CalculationStepItem } from "@/types/calculator";

type FractionMode = "arithmetic" | "simplify" | "decimal-to-fraction";

export function FractionWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<FractionMode>("arithmetic");
  const [op, setOp] = useState<FractionOp>("add");
  const [w1, setW1] = useState("0");
  const [n1, setN1] = useState("1");
  const [d1, setD1] = useState("3");
  const [w2, setW2] = useState("0");
  const [n2, setN2] = useState("1");
  const [d2, setD2] = useState("6");
  const [decStr, setDecStr] = useState("0.375");

  let primaryLabel = "Exact Fraction Result";
  let primaryValue = "—";
  let errorMsg: string | null = null;
  let steps: CalculationStepItem[] = [];
  let secondaryResults: { label: string; value: string; tone?: "primary" }[] = [];

  if (mode === "arithmetic") {
    const f1 = parseMixedFractionInput({
      whole: Number(w1 || "0"),
      numerator: Number(n1),
      denominator: Number(d1),
    });
    const f2 = parseMixedFractionInput({
      whole: Number(w2 || "0"),
      numerator: Number(n2),
      denominator: Number(d2),
    });
    if (!f1.ok) errorMsg = f1.error;
    else if (!f2.ok) errorMsg = f2.error;
    else {
      const res = calculateFractionBinary(f1.data, f2.data, op);
      if (res.ok) {
        primaryValue = res.data.improperText;
        steps = res.data.steps.map((s, idx) => ({ label: `Step ${idx + 1}`, expression: s }));
        secondaryResults = [
          { label: "Mixed number", value: res.data.mixedText, tone: "primary" },
          { label: "Decimal equivalent", value: formatNumber(res.data.decimalValue, 8) },
        ];
      } else errorMsg = res.error;
    }
  } else if (mode === "simplify") {
    const f1 = parseMixedFractionInput({
      whole: Number(w1 || "0"),
      numerator: Number(n1),
      denominator: Number(d1),
    });
    if (!f1.ok) errorMsg = f1.error;
    else {
      const formatted = formatFractionResult(f1.data, ["Divided numerator and denominator by GCD"]);
      primaryLabel = "Simplified Fraction";
      primaryValue = formatted.improperText;
      secondaryResults = [
        { label: "Mixed number", value: formatted.mixedText, tone: "primary" },
        { label: "Decimal value", value: formatNumber(formatted.decimalValue, 8) },
      ];
    }
  } else {
    const f = decimalStringToFraction(decStr);
    if (!f.ok) errorMsg = f.error;
    else {
      const formatted = formatFractionResult(f.data, [`Converted ${decStr} and reduced by GCD`]);
      primaryLabel = "Exact Fraction";
      primaryValue = formatted.improperText;
      secondaryResults = [{ label: "Mixed number", value: formatted.mixedText, tone: "primary" }];
    }
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="frac-mode"
              label="Mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as FractionMode)}
              options={[
                { value: "arithmetic", label: "Fraction Operations (+ − × ÷)" },
                { value: "simplify", label: "Simplify / Mixed Fraction" },
                { value: "decimal-to-fraction", label: "Decimal to Fraction" },
              ]}
            />
          }
        />
      }
      mobileSummary={<MobileLiveSummary primaryLabel={primaryLabel} primaryValue={primaryValue} />}
      inputs={
        <>
          <WorkspaceHeader
            icon="divide"
            iconColor="#DB2777"
            title="Fraction Calculator"
            subtitle="Exact BigInt rational arithmetic for proper, improper, and mixed fractions"
            badge={{ label: "Exact Rational", tone: "indigo", Icon: Divide }}
          />

          {mode === "decimal-to-fraction" ? (
            <NumericInput
              id="frac-dec"
              label="Decimal number"
              value={decStr}
              onChange={(e) => setDecStr(e.target.value)}
            />
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <NumericInput
                  id="frac-w1"
                  label="Whole 1"
                  allowDecimal={false}
                  value={w1}
                  onChange={(e) => setW1(e.target.value)}
                />
                <NumericInput
                  id="frac-n1"
                  label="Numerator 1"
                  allowDecimal={false}
                  value={n1}
                  onChange={(e) => setN1(e.target.value)}
                />
                <NumericInput
                  id="frac-d1"
                  label="Denominator 1"
                  allowDecimal={false}
                  value={d1}
                  onChange={(e) => setD1(e.target.value)}
                />
              </div>

              {mode === "arithmetic" ? (
                <>
                  <UnitSelect
                    id="frac-op"
                    label="Operation"
                    value={op}
                    onChange={(e) => setOp(e.target.value as FractionOp)}
                    options={[
                      { value: "add", label: "Add (+)" },
                      { value: "subtract", label: "Subtract (−)" },
                      { value: "multiply", label: "Multiply (×)" },
                      { value: "divide", label: "Divide (÷)" },
                    ]}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <NumericInput
                      id="frac-w2"
                      label="Whole 2"
                      allowDecimal={false}
                      value={w2}
                      onChange={(e) => setW2(e.target.value)}
                    />
                    <NumericInput
                      id="frac-n2"
                      label="Numerator 2"
                      allowDecimal={false}
                      value={n2}
                      onChange={(e) => setN2(e.target.value)}
                    />
                    <NumericInput
                      id="frac-d2"
                      label="Denominator 2"
                      allowDecimal={false}
                      value={d2}
                      onChange={(e) => setD2(e.target.value)}
                    />
                  </div>
                </>
              ) : null}
            </div>
          )}

          {errorMsg ? <ErrorMessage message={errorMsg} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryTone="primary"
          primaryValue={primaryValue}
          secondaryResults={secondaryResults}
          steps={steps}
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
