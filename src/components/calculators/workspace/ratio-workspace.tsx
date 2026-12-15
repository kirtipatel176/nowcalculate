"use client";

import { useState } from "react";
import { Divide } from "lucide-react";
import {
  compareRatios,
  divideQuantityInRatio,
  scaleEquivalentRatio,
  simplifyRatio,
  solveProportion,
  type RatioMode,
} from "@/calculators/mathematics/ratio";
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

export function RatioWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<RatioMode>("simplify");
  const [aStr, setAStr] = useState("12");
  const [bStr, setBStr] = useState("18");
  const [cStr, setCStr] = useState("4");
  const [dStr, setDStr] = useState("");
  const [scaleStr, setScaleStr] = useState("3");
  const [totalQtyStr, setTotalQtyStr] = useState("500");

  let primaryLabel = "Simplified ratio";
  let primaryValue = "—";
  let errorMsg: string | null = null;
  let steps: CalculationStepItem[] = [];
  let secondaryResults: { label: string; value: string; tone?: "primary" | "positive" }[] = [];

  if (mode === "simplify") {
    const res = simplifyRatio(aStr, bStr);
    if (res.ok) {
      primaryValue = `${res.data.a} : ${res.data.b}`;
      steps = res.data.steps.map((s, idx) => ({ label: `Step ${idx + 1}`, expression: s }));
      secondaryResults = [
        { label: "Decimal value (A / B)", value: formatNumber(res.data.decimalRatio, 6) },
      ];
    } else errorMsg = res.error;
  } else if (mode === "equivalent") {
    const res = scaleEquivalentRatio(Number(aStr), Number(bStr), Number(scaleStr));
    if (res.ok) {
      primaryLabel = "Equivalent ratio";
      primaryValue = `${formatNumber(res.data.a, 4)} : ${formatNumber(res.data.b, 4)}`;
      steps = [
        {
          label: "Multiply both sides",
          expression: `(${aStr} × ${scaleStr}) : (${bStr} × ${scaleStr}) = ${primaryValue}`,
        },
      ];
    } else errorMsg = res.error;
  } else if (mode === "solve") {
    const parseOpt = (s: string) => (s.trim() === "" ? null : Number(s));
    const res = solveProportion({
      a: parseOpt(aStr),
      b: parseOpt(bStr),
      c: parseOpt(cStr),
      d: parseOpt(dStr),
    });
    if (res.ok) {
      primaryLabel = `Missing term (${res.data.missingKey.toUpperCase()})`;
      primaryValue = formatNumber(res.data.value, 6);
      steps = [{ label: "Cross multiplication", expression: res.data.step }];
    } else errorMsg = res.error;
  } else if (mode === "divide") {
    const res = divideQuantityInRatio(Number(totalQtyStr), Number(aStr), Number(bStr));
    if (res.ok) {
      primaryLabel = "Split shares";
      primaryValue = `${formatNumber(res.data.shareA, 2)} & ${formatNumber(res.data.shareB, 2)}`;
      secondaryResults = [
        {
          label: `Part A (${formatNumber(res.data.percentA, 1)}%)`,
          value: formatNumber(res.data.shareA, 4),
          tone: "primary",
        },
        {
          label: `Part B (${formatNumber(res.data.percentB, 1)}%)`,
          value: formatNumber(res.data.shareB, 4),
          tone: "positive",
        },
      ];
    } else errorMsg = res.error;
  } else {
    const res = compareRatios(Number(aStr), Number(bStr), Number(cStr), Number(dStr || "6"));
    if (res.ok) {
      primaryLabel = "Comparison";
      const sym = res.data.relation === "greater" ? ">" : res.data.relation === "less" ? "<" : "=";
      primaryValue = `${aStr}:${bStr} ${sym} ${cStr}:${dStr || "6"}`;
      secondaryResults = [
        { label: "Left decimal", value: formatNumber(res.data.leftValue, 6) },
        { label: "Right decimal", value: formatNumber(res.data.rightValue, 6) },
      ];
    } else errorMsg = res.error;
  }

  function handleReset() {
    setMode("simplify");
    setAStr("12");
    setBStr("18");
    setCStr("4");
    setDStr("");
    setScaleStr("3");
    setTotalQtyStr("500");
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="ratio-mode"
              label="Calculation mode"
              value={mode}
              onChange={(e) => {
                const next = e.target.value as RatioMode;
                setMode(next);
                if (next === "compare" && dStr.trim() === "") setDStr("6");
              }}
              options={[
                { value: "simplify", label: "Simplify Ratio (A : B)" },
                { value: "equivalent", label: "Equivalent Ratio (Scale)" },
                { value: "solve", label: "Solve Proportion (A:B = C:D)" },
                { value: "divide", label: "Divide Quantity in Ratio" },
                { value: "compare", label: "Compare Two Ratios" },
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
            iconColor="#7C3AED"
            title="Ratio Calculator"
            subtitle="Simplify, scale, solve proportions, divide quantities, and compare"
            badge={{ label: "Exact GCD", tone: "indigo", Icon: Divide }}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <NumericInput
              id="ratio-a"
              label="Term A"
              value={aStr}
              onChange={(e) => setAStr(e.target.value)}
            />
            <NumericInput
              id="ratio-b"
              label="Term B"
              value={bStr}
              onChange={(e) => setBStr(e.target.value)}
            />
          </div>

          {mode === "equivalent" ? (
            <NumericInput
              id="ratio-scale"
              label="Scale multiplier"
              value={scaleStr}
              onChange={(e) => setScaleStr(e.target.value)}
            />
          ) : null}

          {mode === "divide" ? (
            <NumericInput
              id="ratio-total"
              label="Total quantity to divide"
              value={totalQtyStr}
              onChange={(e) => setTotalQtyStr(e.target.value)}
            />
          ) : null}

          {mode === "solve" || mode === "compare" ? (
            <div className="grid grid-cols-2 gap-2.5">
              <NumericInput
                id="ratio-c"
                label="Term C"
                value={cStr}
                onChange={(e) => setCStr(e.target.value)}
              />
              <NumericInput
                id="ratio-d"
                label={mode === "solve" ? "Term D (leave 1 blank)" : "Term D"}
                value={dStr}
                placeholder={mode === "solve" ? "Unknown" : undefined}
                onChange={(e) => setDStr(e.target.value)}
              />
            </div>
          ) : null}

          {errorMsg ? <ErrorMessage message={errorMsg} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryTone="indigo"
          primaryValue={primaryValue}
          secondaryResults={secondaryResults}
          steps={steps}
          criticalNotice={criticalNotice}
          onReset={handleReset}
        />
      }
    />
  );
}
