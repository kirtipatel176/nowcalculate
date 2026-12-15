"use client";

import { useState } from "react";
import { Weight } from "lucide-react";
import { calculateIdealWeight, type IdealWeightFormulaId } from "@/calculators/health/ideal-weight";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatNumber } from "@/lib/formatting/number";

export function IdealWeightWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [unitSystem, setUnitSystem] = useState<"metric" | "us">("metric");
  const [formula, setFormula] = useState<IdealWeightFormulaId>("devine");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [heightCmStr, setHeightCmStr] = useState("175");
  const [feetStr, setFeetStr] = useState("5");
  const [inchesStr, setInchesStr] = useState("9");

  const heightCm =
    unitSystem === "metric"
      ? Number(heightCmStr)
      : (Number(feetStr) * 12 + Number(inchesStr || "0")) * 2.54;

  const outcome = calculateIdealWeight({ formula, sex, heightCm });
  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="iw-formula"
              label="Reference formula"
              value={formula}
              onChange={(e) => setFormula(e.target.value as IdealWeightFormulaId)}
              options={[
                { value: "devine", label: "Devine (1974 — Default)" },
                { value: "robinson", label: "Robinson (1983)" },
                { value: "miller", label: "Miller (1983)" },
                { value: "hamwi", label: "Hamwi (1964)" },
              ]}
            />
          }
          right={
            <UnitSelect
              id="iw-units"
              label="Units"
              value={unitSystem}
              onChange={(e) => setUnitSystem(e.target.value as "metric" | "us")}
              options={[
                { value: "metric", label: "Metric (cm, kg)" },
                { value: "us", label: "US (ft/in, lb)" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Reference Weight"
          primaryValue={
            data
              ? unitSystem === "metric"
                ? `${formatNumber(data.selectedKg, 1)} kg`
                : `${formatNumber(data.selectedLb, 1)} lb`
              : "—"
          }
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="weight"
            iconColor="#0E7490"
            title="Ideal Weight Calculator"
            subtitle="Compare Devine, Robinson, Miller, and Hamwi clinical reference weights"
            badge={{ label: "Clinical Formulas", tone: "primary", Icon: Weight }}
          />

          <UnitSelect
            id="iw-sex"
            label="Sex (equation parameter)"
            value={sex}
            onChange={(e) => setSex(e.target.value as "male" | "female")}
            options={[
              { value: "male", label: "Male" },
              { value: "female", label: "Female" },
            ]}
          />

          {unitSystem === "metric" ? (
            <NumericInput
              id="iw-ht-cm"
              label="Height (min 152.4 cm / 5 ft)"
              unit="cm"
              value={heightCmStr}
              onChange={(e) => setHeightCmStr(e.target.value)}
            />
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <NumericInput
                id="iw-ft"
                label="Feet (min 5 ft)"
                unit="ft"
                allowDecimal={false}
                value={feetStr}
                onChange={(e) => setFeetStr(e.target.value)}
              />
              <NumericInput
                id="iw-in"
                label="Inches"
                unit="in"
                value={inchesStr}
                onChange={(e) => setInchesStr(e.target.value)}
              />
            </div>
          )}

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={`Reference Weight (${data?.allFormulas.find((f) => f.id === formula)?.name ?? "Devine"})`}
          primaryTone="primary"
          primaryValue={
            data
              ? unitSystem === "metric"
                ? formatNumber(data.selectedKg, 1)
                : formatNumber(data.selectedLb, 1)
              : "—"
          }
          primaryUnit={unitSystem === "metric" ? "kg" : "lb"}
          primarySubtext={
            data
              ? unitSystem === "metric"
                ? `Equivalent to ${formatNumber(data.selectedLb, 1)} lb`
                : `Equivalent to ${formatNumber(data.selectedKg, 1)} kg`
              : undefined
          }
          secondaryResults={
            data
              ? data.allFormulas.map((f) => ({
                  label: f.name,
                  value: `${formatNumber(f.kg, 1)} kg (${formatNumber(f.lb, 1)} lb)`,
                }))
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
