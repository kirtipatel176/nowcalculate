"use client";

import { useState } from "react";
import { Activity } from "lucide-react";
import { calculateCalorieEquations, type CalorieFormulaId } from "@/calculators/health/calorie";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { validateNumericInput } from "@/lib/validation/numeric";

export function BmrWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [unitSystem, setUnitSystem] = useState<"metric" | "us">("metric");
  const [formula, setFormula] = useState<CalorieFormulaId>("mifflin-st-jeor");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [ageStr, setAgeStr] = useState("30");
  const [weightStr, setWeightStr] = useState("70");
  const [heightCmStr, setHeightCmStr] = useState("175");
  const [feetStr, setFeetStr] = useState("5");
  const [inchesStr, setInchesStr] = useState("9");
  const [bodyFatStr, setBodyFatStr] = useState("18");

  const vAge = validateNumericInput(ageStr, {
    required: true,
    min: 15,
    max: 120,
    allowDecimal: false,
    label: "Age",
  });
  const vWt = validateNumericInput(weightStr, {
    required: true,
    min: 20,
    max: 400,
    label: "Weight",
  });
  const vHt = validateNumericInput(heightCmStr, {
    required: unitSystem === "metric",
    min: 90,
    max: 260,
    label: "Height",
  });
  const vFt = validateNumericInput(feetStr, {
    required: unitSystem === "us",
    min: 3,
    max: 8,
    allowDecimal: false,
    label: "Feet",
  });
  const vIn = validateNumericInput(inchesStr, {
    required: unitSystem === "us",
    min: 0,
    max: 11.9,
    label: "Inches",
  });
  const vBf = validateNumericInput(bodyFatStr, {
    required: formula === "katch-mcardle",
    min: 2,
    max: 75,
    label: "Body fat %",
  });

  const weightKg = unitSystem === "metric" ? (vWt.value ?? 0) : (vWt.value ?? 0) * 0.45359237;
  const heightCm =
    unitSystem === "metric" ? (vHt.value ?? 0) : ((vFt.value ?? 0) * 12 + (vIn.value ?? 0)) * 2.54;

  const valid =
    vAge.valid &&
    vWt.valid &&
    (unitSystem === "metric" ? vHt.valid : vFt.valid && vIn.valid) &&
    (formula !== "katch-mcardle" || vBf.valid);

  const outcome = valid
    ? calculateCalorieEquations({
        formula,
        sex,
        ageYears: vAge.value!,
        weightKg,
        heightCm,
        activityMultiplier: 1.2,
        bodyFatPercent: vBf.valid ? (vBf.value ?? undefined) : undefined,
      })
    : null;

  const data = outcome && outcome.ok ? outcome.data : null;

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            left={
              <UnitSelect
                id="bmr-formula"
                label="Resting energy equation"
                value={formula}
                onChange={(e) => setFormula(e.target.value as CalorieFormulaId)}
                options={[
                  { value: "mifflin-st-jeor", label: "Mifflin–St Jeor (Recommended)" },
                  { value: "harris-benedict-1984", label: "Revised Harris–Benedict (1984)" },
                  { value: "katch-mcardle", label: "Katch–McArdle (Body Fat %)" },
                ]}
              />
            }
            right={
              <UnitSelect
                id="bmr-units"
                label="Units"
                value={unitSystem}
                onChange={(e) => {
                  const next = e.target.value as "metric" | "us";
                  setUnitSystem(next);
                  if (next === "us") setWeightStr("154");
                  else setWeightStr("70");
                }}
                options={[
                  { value: "metric", label: "Metric (kg, cm)" },
                  { value: "us", label: "US (lb, ft/in)" },
                ]}
              />
            }
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel="Resting BMR"
            primaryTone="indigo"
            primaryValue={
              data ? `${Math.round(data.restingCalories).toLocaleString()} kcal/day` : "—"
            }
          />
        }
        inputs={
          <>
            <WorkspaceHeader
              icon="activity"
              iconColor="#7C3AED"
              title="BMR Calculator"
              subtitle="Estimate Basal Metabolic Rate and compare clinical resting-energy formulas"
              badge={{ label: "Resting Energy", tone: "indigo", Icon: Activity }}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {formula !== "katch-mcardle" ? (
                <UnitSelect
                  id="bmr-sex"
                  label="Sex (equation parameter)"
                  value={sex}
                  onChange={(e) => setSex(e.target.value as "male" | "female")}
                  options={[
                    { value: "male", label: "Male equation" },
                    { value: "female", label: "Female equation" },
                  ]}
                />
              ) : (
                <NumericInput
                  id="bmr-bf"
                  label="Body fat percentage"
                  unit="%"
                  value={bodyFatStr}
                  onChange={(e) => setBodyFatStr(e.target.value)}
                  error={vBf.error}
                />
              )}

              <NumericInput
                id="bmr-age"
                label="Age"
                unit="yr"
                allowDecimal={false}
                value={ageStr}
                onChange={(e) => setAgeStr(e.target.value)}
                error={vAge.error}
              />
              <NumericInput
                id="bmr-wt"
                label="Weight"
                unit={unitSystem === "metric" ? "kg" : "lb"}
                value={weightStr}
                onChange={(e) => setWeightStr(e.target.value)}
                error={vWt.error}
              />

              {unitSystem === "metric" ? (
                <NumericInput
                  id="bmr-ht"
                  label="Height"
                  unit="cm"
                  value={heightCmStr}
                  onChange={(e) => setHeightCmStr(e.target.value)}
                  error={vHt.error}
                />
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <NumericInput
                    id="bmr-ft"
                    label="Height (ft)"
                    unit="ft"
                    allowDecimal={false}
                    value={feetStr}
                    onChange={(e) => setFeetStr(e.target.value)}
                    error={vFt.error}
                  />
                  <NumericInput
                    id="bmr-in"
                    label="Height (in)"
                    unit="in"
                    value={inchesStr}
                    onChange={(e) => setInchesStr(e.target.value)}
                    error={vIn.error}
                  />
                </div>
              )}
            </div>

            {outcome && !outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel={`${data?.selectedFormulaName ?? "Basal"} Resting Energy (${data?.metricLabel ?? "BMR"})`}
            primaryTone="indigo"
            primaryValue={data ? Math.round(data.restingCalories).toLocaleString() : "—"}
            primaryUnit="kcal / day"
            secondaryResults={
              data
                ? data.comparison.map((row) => ({
                    label: row.name,
                    value:
                      row.restingCalories !== null
                        ? `${Math.round(row.restingCalories).toLocaleString()} kcal/day`
                        : (row.missingRequirement ?? "Needs body fat %"),
                  }))
                : []
            }
            criticalNotice={criticalNotice}
          />
        }
      />

      {data ? (
        <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <h3 className="mb-2.5 text-[15px] font-semibold text-[var(--color-text-primary)]">
            Secondary Daily Maintenance Estimates (BMR × Activity Factor)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <th className="py-2 pr-3 font-medium">Activity Level</th>
                  <th className="py-2 pr-3 font-medium">Factor</th>
                  <th className="py-2 text-right font-medium">Approx. TDEE</th>
                </tr>
              </thead>
              <tbody>
                {data.activityBreakdown.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-[var(--color-border)] last:border-b-0"
                  >
                    <td className="py-2 pr-3 font-medium text-[var(--color-text-primary)]">
                      {row.label}
                    </td>
                    <td className="py-2 pr-3 tabular-nums text-[var(--color-text-secondary)]">
                      ×{row.multiplier}
                    </td>
                    <td className="py-2 text-right tabular-nums font-semibold text-[var(--color-text-primary)]">
                      {Math.round(row.maintenanceCalories).toLocaleString()} kcal/day
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
