"use client";

import { useState } from "react";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorModeSelector,
  CalculatorToolbar,
} from "@/components/calculators/compact/calculator-toolbar";
import { HeartPulse } from "lucide-react";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import {
  calculateBmiImperial,
  calculateBmiMetric,
  type AdultBmiCategory,
} from "@/calculators/health/bmi";
import { validateNumericInput } from "@/lib/validation/numeric";

const CATEGORY_EXPLANATIONS: Record<AdultBmiCategory, string> = {
  Underweight: "Adult BMI below 18.5. Screening metric only; consult a clinician if concerned.",
  "Healthy weight": "Adult BMI from 18.5 to below 25.0 under CDC adult screening ranges.",
  Overweight: "Adult BMI from 25.0 to below 30.0. Does not separate muscle from body fat.",
  "Obesity class 1": "Adult BMI from 30.0 to below 35.0 under CDC adult classification.",
  "Obesity class 2": "Adult BMI from 35.0 to below 40.0 under CDC adult classification.",
  "Obesity class 3": "Adult BMI of 40.0 or higher under CDC adult classification.",
};

export function BmiWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");
  const [ageStr, setAgeStr] = useState("25");
  const [weightKgStr, setWeightKgStr] = useState("70");
  const [heightCmStr, setHeightCmStr] = useState("175");
  const [weightLbsStr, setWeightLbsStr] = useState("154");
  const [feetStr, setFeetStr] = useState("5");
  const [inchesStr, setInchesStr] = useState("9");

  const vAge = validateNumericInput(ageStr, {
    required: true,
    allowDecimal: false,
    min: 1,
    max: 120,
    label: "Age",
  });
  const vWKg = validateNumericInput(weightKgStr, { required: true, min: 0.1, label: "Weight" });
  const vHCm = validateNumericInput(heightCmStr, { required: true, min: 1, label: "Height" });
  const vWLbs = validateNumericInput(weightLbsStr, { required: true, min: 0.1, label: "Weight" });
  const vFt = validateNumericInput(feetStr, {
    required: true,
    allowDecimal: false,
    min: 0,
    label: "Feet",
  });
  const vIn = validateNumericInput(inchesStr, { required: true, min: 0, label: "Inches" });

  let res: ReturnType<typeof calculateBmiMetric> | null = null;
  if (vAge.valid && vAge.value !== null) {
    if (unitSystem === "metric" && vWKg.valid && vHCm.valid) {
      res = calculateBmiMetric(vWKg.value ?? 0, vHCm.value ?? 0, vAge.value);
    } else if (unitSystem === "imperial" && vWLbs.valid && vFt.valid && vIn.valid) {
      res = calculateBmiImperial(vWLbs.value ?? 0, vFt.value ?? 0, vIn.value ?? 0, vAge.value);
    }
  }

  const data = res?.ok ? res.data : null;
  const categoryTone =
    data?.category === "Healthy weight"
      ? ("positive" as const)
      : data?.category === "Underweight" || data?.category === "Overweight"
        ? ("warning" as const)
        : data
          ? ("negative" as const)
          : ("default" as const);

  // Position marker on a 15..45 BMI visual scale
  const markerPct = data
    ? Math.max(2, Math.min(98, ((data.unroundedBmi - 15) / (45 - 15)) * 100))
    : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          modeLabel="Units"
          left={
            <CalculatorModeSelector
              label="Measurement system"
              value={unitSystem}
              onChange={setUnitSystem}
              options={[
                { value: "metric", label: "Metric (kg, cm)" },
                { value: "imperial", label: "Imperial (lb, ft/in)" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Adult BMI"
          primaryTone={data?.category === "Healthy weight" ? "positive" : "primary"}
          primaryValue={data ? data.displayBmi : "—"}
          metrics={data ? [{ label: "Category", value: data.category, tone: categoryTone }] : []}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="heart-pulse"
            iconColor="#DC2626"
            title="BMI Calculator"
            subtitle="Check body mass index and healthy weight range"
            badge={{
              label: "Adult Screening",
              tone: "negative",
              Icon: HeartPulse,
            }}
          />
          <NumericInput
            id="bmi-age"
            label="Age (adults 20+)"
            unit="yr"
            allowDecimal={false}
            value={ageStr}
            onChange={(e) => setAgeStr(e.target.value)}
            error={vAge.error}
          />

          {unitSystem === "metric" ? (
            <>
              <NumericInput
                id="bmi-weight-kg"
                label="Weight"
                unit="kg"
                value={weightKgStr}
                onChange={(e) => setWeightKgStr(e.target.value)}
                error={vWKg.error}
              />
              <NumericInput
                id="bmi-height-cm"
                label="Height"
                unit="cm"
                value={heightCmStr}
                onChange={(e) => setHeightCmStr(e.target.value)}
                error={vHCm.error}
              />
            </>
          ) : (
            <>
              <NumericInput
                id="bmi-weight-lbs"
                label="Weight"
                unit="lbs"
                value={weightLbsStr}
                onChange={(e) => setWeightLbsStr(e.target.value)}
                error={vWLbs.error}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <NumericInput
                  id="bmi-height-ft"
                  label="Height (ft)"
                  unit="ft"
                  allowDecimal={false}
                  value={feetStr}
                  onChange={(e) => setFeetStr(e.target.value)}
                  error={vFt.error}
                />
                <NumericInput
                  id="bmi-height-in"
                  label="Height (in)"
                  unit="in"
                  value={inchesStr}
                  onChange={(e) => setInchesStr(e.target.value)}
                  error={vIn.error}
                />
              </div>
            </>
          )}

          {res && !res.ok ? <ErrorMessage message={res.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Adult BMI"
          primaryTone={data?.category === "Healthy weight" ? "positive" : "primary"}
          primaryValue={data ? data.displayBmi : "—"}
          primarySubtext={data ? data.category : undefined}
          secondaryResults={
            data
              ? [
                  {
                    label: "CDC Classification",
                    value: data.category,
                    tone: categoryTone,
                  },
                  {
                    label: "Notes",
                    value: data.boundaryPrecisionNote ?? CATEGORY_EXPLANATIONS[data.category],
                  },
                ]
              : []
          }
          customVisual={
            markerPct !== null ? (
              <div className="space-y-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                <div className="flex justify-between text-[11px] font-medium text-[var(--color-text-secondary)]">
                  <span>Underweight (&lt;18.5)</span>
                  <span>Healthy (18.5–25)</span>
                  <span>Overweight (25–30)</span>
                  <span>Obesity (30+)</span>
                </div>
                <div className="relative pt-3">
                  <div
                    aria-hidden="true"
                    data-testid="bmi-range-arrow"
                    style={{ left: `${markerPct}%` }}
                    className="pointer-events-none absolute top-0 -translate-x-1/2"
                  >
                    <svg
                      width="12"
                      height="9"
                      viewBox="0 0 12 9"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="block text-[#20212B]"
                    >
                      <path d="M6 9L0.803848 0L11.1962 0L6 9Z" fill="currentColor" />
                    </svg>
                  </div>
                  <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-bg-page)]">
                    <div className="flex h-full w-full">
                      <div className="h-full bg-[#60A5FA]" style={{ width: "11.6%" }} />
                      <div className="h-full bg-[#15803D]" style={{ width: "21.7%" }} />
                      <div className="h-full bg-[#F59E0B]" style={{ width: "16.7%" }} />
                      <div className="h-full bg-[#DC2626]" style={{ width: "50%" }} />
                    </div>
                    <div
                      aria-hidden="true"
                      style={{ left: `${markerPct}%` }}
                      className="absolute top-0 h-full w-0.5 -translate-x-1/2 bg-[#20212B]"
                    />
                  </div>
                </div>
              </div>
            ) : null
          }
          criticalNotice={
            criticalNotice ??
            "BMI is a population screening metric. It does not directly measure body fat or distinguish muscle mass, and does not diagnose medical conditions."
          }
          onReset={() => {
            setAgeStr("25");
            setWeightKgStr("70");
            setHeightCmStr("175");
            setWeightLbsStr("154");
            setFeetStr("5");
            setInchesStr("9");
          }}
        />
      }
    />
  );
}
