"use client";

import { useState } from "react";
import { Baby } from "lucide-react";
import {
  calculatePregnancyDueDate,
  type PregnancyDatingMethod,
} from "@/calculators/health/pregnancy-due-date";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";

export function PregnancyDueDateWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [method, setMethod] = useState<PregnancyDatingMethod>("lmp");
  const [refDate, setRefDate] = useState("2026-09-01");
  const [cycleStr, setCycleStr] = useState("28");
  const [embryoAge, setEmbryoAge] = useState<3 | 5>(5);

  const outcome = calculatePregnancyDueDate({
    method,
    referenceDateIso: refDate,
    cycleLengthDays: Number(cycleStr),
    embryoAgeDays: embryoAge,
    asOfDateIso: "2026-12-15",
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="preg-method"
              label="Dating method"
              value={method}
              onChange={(e) => setMethod(e.target.value as PregnancyDatingMethod)}
              options={[
                { value: "lmp", label: "Last Menstrual Period (LMP + 280d)" },
                { value: "conception", label: "Known Conception Date (+266d)" },
                { value: "ivf", label: "IVF Embryo Transfer Date" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Estimated Due Date"
          primaryValue={data ? data.dueDateFormatted : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="baby"
            iconColor="#DB2777"
            title="Pregnancy Due Date Calculator"
            subtitle="Estimate due date (EDD), gestational weeks, and trimester from LMP, conception, or IVF"
            badge={{ label: "Clinical Reference", tone: "indigo", Icon: Baby }}
          />

          <div className="space-y-1">
            <label
              htmlFor="preg-date"
              className="block text-[13px] font-medium text-[var(--color-text-primary)]"
            >
              {method === "lmp"
                ? "First day of last menstrual period"
                : method === "conception"
                  ? "Conception date"
                  : "Embryo transfer date"}
            </label>
            <input
              id="preg-date"
              type="date"
              value={refDate}
              onChange={(e) => setRefDate(e.target.value)}
              className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[16px]"
            />
          </div>

          {method === "lmp" ? (
            <NumericInput
              id="preg-cycle"
              label="Average cycle length"
              unit="days"
              allowDecimal={false}
              value={cycleStr}
              onChange={(e) => setCycleStr(e.target.value)}
            />
          ) : null}

          {method === "ivf" ? (
            <UnitSelect
              id="preg-embryo"
              label="Embryo age at transfer"
              value={String(embryoAge)}
              onChange={(e) => setEmbryoAge(Number(e.target.value) as 3 | 5)}
              options={[
                { value: "3", label: "Day 3 Embryo (263 days to EDD)" },
                { value: "5", label: "Day 5 Blastocyst (261 days to EDD)" },
              ]}
            />
          ) : null}

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Estimated Due Date (EDD)"
          primaryTone="indigo"
          primaryValue={data ? data.dueDateFormatted : "—"}
          primarySubtext={
            data
              ? `Gestational age: ${data.gestationalWeeks} weeks, ${data.gestationalRemainderDays} days · Trimester ${data.trimester}`
              : undefined
          }
          secondaryResults={
            data
              ? [
                  { label: "ISO Due Date", value: data.dueDateIso },
                  { label: "Trimester", value: `Trimester ${data.trimester}`, tone: "primary" },
                  { label: "Estimated conception", value: data.conceptionEstimatedIso },
                ]
              : []
          }
          criticalNotice={
            criticalNotice ??
            "Estimated due dates are statistical estimates (~4% deliver on the exact date). Confirm gestational dating with your obstetric clinician or ultrasound."
          }
        />
      }
    />
  );
}
