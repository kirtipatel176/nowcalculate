"use client";

import { useState } from "react";
import { PersonStanding } from "lucide-react";
import { calculateUsNavyBodyFat } from "@/calculators/fitness/body-fat";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatNumber } from "@/lib/formatting/number";

export function BodyFatWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [unitSystem, setUnitSystem] = useState<"metric" | "us">("metric");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [heightStr, setHeightStr] = useState("178");
  const [neckStr, setNeckStr] = useState("38");
  const [waistStr, setWaistStr] = useState("85");
  const [hipStr, setHipStr] = useState("96");
  const [weightStr, setWeightStr] = useState("75");

  const lenUnit = unitSystem === "metric" ? "cm" : "in";
  const weightKg = unitSystem === "metric" ? Number(weightStr) : Number(weightStr) * 0.45359237;

  const outcome = calculateUsNavyBodyFat({
    sex,
    unitSystem,
    height: Number(heightStr),
    neck: Number(neckStr),
    waist: Number(waistStr),
    hip: sex === "female" ? Number(hipStr) : undefined,
    weightKg: weightStr.trim() ? weightKg : undefined,
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="bf-sex"
              label="Equation sex"
              value={sex}
              onChange={(e) => setSex(e.target.value as "male" | "female")}
              options={[
                { value: "male", label: "Male (Hodgdon-Beckett 1984)" },
                { value: "female", label: "Female (Hodgdon-Beckett 1984)" },
              ]}
            />
          }
          right={
            <UnitSelect
              id="bf-units"
              label="Units"
              value={unitSystem}
              onChange={(e) => {
                const next = e.target.value as "metric" | "us";
                setUnitSystem(next);
                if (next === "us") {
                  setHeightStr("70");
                  setNeckStr("15");
                  setWaistStr("33.5");
                  setHipStr("38");
                  setWeightStr("165");
                } else {
                  setHeightStr("178");
                  setNeckStr("38");
                  setWaistStr("85");
                  setHipStr("96");
                  setWeightStr("75");
                }
              }}
              options={[
                { value: "metric", label: "Metric (cm, kg)" },
                { value: "us", label: "US (in, lb)" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Estimated Body Fat"
          primaryValue={data ? `${formatNumber(data.bodyFatPercent, 1)}%` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="person-standing"
            iconColor="#EA580C"
            title="Body Fat Calculator"
            subtitle="U.S. Navy circumference method for body fat %, fat mass, and lean mass"
            badge={{ label: "U.S. Navy Method", tone: "warning", Icon: PersonStanding }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <NumericInput
              id="bf-ht"
              label="Height"
              unit={lenUnit}
              value={heightStr}
              onChange={(e) => setHeightStr(e.target.value)}
            />
            <NumericInput
              id="bf-neck"
              label="Neck circumference"
              unit={lenUnit}
              value={neckStr}
              onChange={(e) => setNeckStr(e.target.value)}
            />
            <NumericInput
              id="bf-waist"
              label={sex === "male" ? "Abdominal waist (at navel)" : "Waist (narrowest point)"}
              unit={lenUnit}
              value={waistStr}
              onChange={(e) => setWaistStr(e.target.value)}
            />
            {sex === "female" ? (
              <NumericInput
                id="bf-hip"
                label="Hip (widest point)"
                unit={lenUnit}
                value={hipStr}
                onChange={(e) => setHipStr(e.target.value)}
              />
            ) : null}
            <NumericInput
              id="bf-weight"
              label="Weight (for lean/fat mass)"
              unit={unitSystem === "metric" ? "kg" : "lb"}
              value={weightStr}
              onChange={(e) => setWeightStr(e.target.value)}
            />
          </div>

          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-2.5 text-[12px] text-[var(--color-text-secondary)]">
            <strong className="text-[var(--color-text-primary)]">Measurement points:</strong>{" "}
            Measure neck just below the larynx, waist horizontally (
            {sex === "male" ? "at navel level" : "at narrowest natural waist"}),
            {sex === "female" ? " and hips at the widest gluteal protrusion," : ""} keeping tape
            snug without compressing skin.
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Estimated Body Fat Percentage"
          primaryTone="primary"
          primaryValue={data ? formatNumber(data.bodyFatPercent, 1) : "—"}
          primaryUnit="%"
          secondaryResults={
            data
              ? [
                  ...(data.fatMassKg !== undefined
                    ? [
                        {
                          label: "Estimated fat mass",
                          value: `${formatNumber(unitSystem === "metric" ? data.fatMassKg : data.fatMassKg * 2.20462, 1)} ${unitSystem === "metric" ? "kg" : "lb"}`,
                        },
                        {
                          label: "Estimated lean body mass",
                          value: `${formatNumber(unitSystem === "metric" ? data.leanBodyMassKg! : data.leanBodyMassKg! * 2.20462, 1)} ${unitSystem === "metric" ? "kg" : "lb"}`,
                          tone: "positive" as const,
                        },
                      ]
                    : []),
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
