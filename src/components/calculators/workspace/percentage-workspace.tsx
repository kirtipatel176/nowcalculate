"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import {
  calculateDecreaseByPercent,
  calculateIncreaseByPercent,
  calculateOriginalFromPercent,
  calculatePercentChange,
  calculatePercentDifference,
  calculatePercentOf,
  calculatePercentagePoints,
  calculateReversePercentChange,
  calculateWhatPercent,
  type PercentageMode,
} from "@/calculators/mathematics/percentage";
import { validateNumericInput } from "@/lib/validation/numeric";
import type { CalculationStepItem } from "@/types/calculator";

const MODE_OPTIONS: readonly { value: PercentageMode; label: string }[] = [
  { value: "percent-of", label: "X% of Y" },
  { value: "what-percent", label: "X is what % of Y" },
  { value: "find-original", label: "Find original (X is Y%)" },
  { value: "percent-change", label: "% Change (X to Y)" },
  { value: "increase-by", label: "Increase X by Y%" },
  { value: "decrease-by", label: "Decrease X by Y%" },
  { value: "percent-difference", label: "% Difference (X vs Y)" },
  { value: "reverse-change", label: "Reverse % change" },
  { value: "percentage-points", label: "Percentage points" },
] as const;

const FIELD_META: Record<
  PercentageMode,
  {
    aLabel: string;
    aUnit?: string;
    bLabel: string;
    bUnit?: string;
    defaultA: string;
    defaultB: string;
  }
> = {
  "percent-of": {
    aLabel: "Percentage",
    aUnit: "%",
    bLabel: "Number",
    defaultA: "15",
    defaultB: "200",
  },
  "what-percent": {
    aLabel: "First number",
    bLabel: "Reference number",
    defaultA: "25",
    defaultB: "200",
  },
  "find-original": {
    aLabel: "Known amount",
    bLabel: "Percentage",
    bUnit: "%",
    defaultA: "30",
    defaultB: "15",
  },
  "percent-change": {
    aLabel: "Original value",
    bLabel: "New value",
    defaultA: "100",
    defaultB: "125",
  },
  "increase-by": {
    aLabel: "Original value",
    bLabel: "Increase by",
    bUnit: "%",
    defaultA: "500",
    defaultB: "20",
  },
  "decrease-by": {
    aLabel: "Original value",
    bLabel: "Decrease by",
    bUnit: "%",
    defaultA: "500",
    defaultB: "20",
  },
  "percent-difference": {
    aLabel: "First value",
    bLabel: "Second value",
    defaultA: "80",
    defaultB: "120",
  },
  "reverse-change": {
    aLabel: "Final value",
    bLabel: "Signed % change",
    bUnit: "%",
    defaultA: "120",
    defaultB: "20",
  },
  "percentage-points": {
    aLabel: "Original percentage",
    aUnit: "%",
    bLabel: "New percentage",
    bUnit: "%",
    defaultA: "20",
    defaultB: "25",
  },
};

export function PercentageWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<PercentageMode>("percent-of");
  const [valAStr, setValAStr] = useState("15");
  const [valBStr, setValBStr] = useState("200");

  const meta = FIELD_META[mode];

  function handleModeChange(nextMode: PercentageMode) {
    setMode(nextMode);
    setValAStr(FIELD_META[nextMode].defaultA);
    setValBStr(FIELD_META[nextMode].defaultB);
  }

  function handleReset() {
    setValAStr(meta.defaultA);
    setValBStr(meta.defaultB);
  }

  const vA = validateNumericInput(valAStr, {
    required: true,
    allowNegative: true,
    label: meta.aLabel,
  });
  const vB = validateNumericInput(valBStr, {
    required: true,
    allowNegative: true,
    label: meta.bLabel,
  });

  let primaryLabel = "Result";
  let primaryValue = "—";
  let primaryUnit: string | undefined;
  let sentence = "";
  let engineError: string | null = null;
  let steps: CalculationStepItem[] = [];
  let secondaryResults: { label: string; value: string; tone?: "positive" | "negative" }[] = [];

  if (vA.valid && vA.value !== null && vB.valid && vB.value !== null) {
    const a = vA.value;
    const b = vB.value;

    if (mode === "percent-of") {
      const res = calculatePercentOf(a, b);
      if (res.ok) {
        primaryLabel = `${a}% of ${b}`;
        primaryValue = res.data.formatted;
        sentence = `${a}% of ${b} = ${res.data.formatted}`;
        steps = [
          { label: "Formula", expression: `${b} × ${a} ÷ 100` },
          { label: "Result", expression: res.data.formatted },
        ];
      } else engineError = res.error;
    } else if (mode === "what-percent") {
      const res = calculateWhatPercent(a, b);
      if (res.ok) {
        primaryLabel = `${a} out of ${b}`;
        primaryValue = `${res.data.formatted}%`;
        sentence = `${a} is ${res.data.formatted}% of ${b}`;
        steps = [
          { label: "Formula", expression: `(${a} ÷ ${b}) × 100` },
          { label: "Percentage", expression: `${res.data.formatted}%` },
        ];
      } else engineError = res.error;
    } else if (mode === "find-original") {
      const res = calculateOriginalFromPercent(a, b);
      if (res.ok) {
        primaryLabel = "Original number";
        primaryValue = res.data.formatted;
        sentence = `${a} is ${b}% of ${res.data.formatted}`;
        steps = [
          { label: "Formula", expression: `(${a} × 100) ÷ ${b}` },
          { label: "Original number", expression: res.data.formatted },
        ];
      } else engineError = res.error;
    } else if (mode === "percent-change") {
      const res = calculatePercentChange(a, b);
      if (res.ok) {
        primaryLabel = "Percentage change";
        primaryValue = `${res.data.formatted}%`;
        sentence = `${a} to ${b} = ${res.data.formatted}% (${res.data.direction})`;
        steps = [
          { label: "Difference", expression: `${b} − ${a}` },
          { label: "Percentage change", expression: `${res.data.formatted}%` },
        ];
        secondaryResults = [
          {
            label: "Direction",
            value:
              res.data.direction === "increase"
                ? "Increase"
                : res.data.direction === "decrease"
                  ? "Decrease"
                  : "No change",
            tone:
              res.data.direction === "increase"
                ? "positive"
                : res.data.direction === "decrease"
                  ? "negative"
                  : undefined,
          },
        ];
      } else engineError = res.error;
    } else if (mode === "increase-by") {
      const res = calculateIncreaseByPercent(a, b);
      if (res.ok) {
        primaryLabel = `${a} increased by ${b}%`;
        primaryValue = res.data.formatted;
        sentence = `Increase ${a} by ${b}% = ${res.data.formatted}`;
        steps = [
          { label: "Formula", expression: `${a} × (1 + ${b} ÷ 100)` },
          { label: "Amount added", expression: res.data.deltaFormatted },
        ];
        secondaryResults = [
          { label: "Amount added", value: res.data.deltaFormatted, tone: "positive" },
        ];
      } else engineError = res.error;
    } else if (mode === "decrease-by") {
      const res = calculateDecreaseByPercent(a, b);
      if (res.ok) {
        primaryLabel = `${a} decreased by ${b}%`;
        primaryValue = res.data.formatted;
        sentence = `Decrease ${a} by ${b}% = ${res.data.formatted}`;
        steps = [
          { label: "Formula", expression: `${a} × (1 − ${b} ÷ 100)` },
          { label: "Amount subtracted", expression: res.data.deltaFormatted },
        ];
        secondaryResults = [{ label: "Amount subtracted", value: res.data.deltaFormatted }];
      } else engineError = res.error;
    } else if (mode === "percent-difference") {
      const res = calculatePercentDifference(a, b);
      if (res.ok) {
        primaryLabel = "Percentage difference";
        primaryValue = `${res.data.formatted}%`;
        sentence = `Difference between ${a} and ${b} = ${res.data.formatted}%`;
        steps = [
          { label: "Absolute difference", expression: `|${a} − ${b}|` },
          { label: "Average", expression: `(${a} + ${b}) ÷ 2` },
          { label: "Percentage difference", expression: `${res.data.formatted}%` },
        ];
      } else engineError = res.error;
    } else if (mode === "reverse-change") {
      const res = calculateReversePercentChange(a, b);
      if (res.ok) {
        primaryLabel = "Original value";
        primaryValue = res.data.formatted;
        sentence = `${a} after ${b}% change gives original value ${res.data.formatted}`;
        steps = [
          { label: "Formula", expression: `${a} ÷ (1 + ${b} ÷ 100)` },
          { label: "Original value", expression: res.data.formatted },
        ];
      } else engineError = res.error;
    } else if (mode === "percentage-points") {
      const res = calculatePercentagePoints(a, b);
      if (res.ok) {
        primaryLabel = "Percentage-point change";
        primaryValue = `${res.data.pointsFormatted} pp`;
        sentence = `From ${a}% to ${b}%: ${res.data.pointsFormatted} percentage points`;
        steps = [
          {
            label: "Percentage points",
            expression: `${b}% − ${a}% = ${res.data.pointsFormatted} pp`,
          },
          ...(res.data.relativeFormatted
            ? [{ label: "Relative % change", expression: `${res.data.relativeFormatted}%` }]
            : []),
        ];
        if (res.data.relativeFormatted) {
          secondaryResults = [
            { label: "Relative change", value: `${res.data.relativeFormatted}%` },
          ];
        }
      } else engineError = res.error;
    }
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="pct-mode"
                className="text-[13px] font-medium text-[var(--color-text-secondary)]"
              >
                Operation
              </label>
              <select
                id="pct-mode"
                value={mode}
                onChange={(e) => handleModeChange(e.target.value as PercentageMode)}
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[14px] font-medium text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none sm:w-auto md:min-h-[40px]"
              >
                {MODE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          }
        />
      }
      mobileSummary={<MobileLiveSummary primaryLabel={primaryLabel} primaryValue={primaryValue} />}
      inputs={
        <>
          <WorkspaceHeader
            icon="percent"
            iconColor="#EA580C"
            title="Percentage Calculator"
            subtitle="Find percentages, percent change, and original values"
            badge={{
              label: MODE_OPTIONS.find((m) => m.value === mode)?.label ?? "Percentage",
              tone: "warning",
              Icon: Percent,
            }}
          />
          <NumericInput
            id="pct-input-a"
            label={meta.aLabel}
            unit={meta.aUnit}
            value={valAStr}
            onChange={(e) => setValAStr(e.target.value)}
            error={vA.error}
          />
          <NumericInput
            id="pct-input-b"
            label={meta.bLabel}
            unit={meta.bUnit}
            value={valBStr}
            onChange={(e) => setValBStr(e.target.value)}
            error={vB.error}
          />
          {engineError ? <ErrorMessage message={engineError} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryTone="primary"
          primaryValue={primaryValue}
          primaryUnit={primaryUnit}
          primarySubtext={sentence || undefined}
          secondaryResults={secondaryResults}
          steps={steps}
          criticalNotice={criticalNotice}
          onReset={handleReset}
        />
      }
    />
  );
}
