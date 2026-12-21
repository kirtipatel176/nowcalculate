"use client";

import { useState } from "react";
import { GraduationCap, Plus, Trash2 } from "lucide-react";
import {
  calculateSemesterCgpa,
  convertCgpaToPercentage,
  type CgpaScheme,
} from "@/calculators/education/gpa";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorToolbar,
  CalculatorModeSelector,
} from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";

export function CgpaWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<"semesters" | "percentage">("semesters");
  const [scheme, setScheme] = useState<CgpaScheme | "">("");
  const [cgpa, setCgpa] = useState("");
  const [scaleMaxStr, setScaleMaxStr] = useState("10.0");
  const [prevCgpaStr, setPrevCgpaStr] = useState("");
  const [prevCreditsStr, setPrevCreditsStr] = useState("");
  const [semesters, setSemesters] = useState([
    { id: "s1", name: "Semester 1", sgpa: "8.4", credits: "22" },
    { id: "s2", name: "Semester 2", sgpa: "8.8", credits: "24" },
    { id: "s3", name: "Semester 3", sgpa: "9.0", credits: "22" },
  ]);

  const scaleMax = Number(scaleMaxStr);
  const outcome = calculateSemesterCgpa(
    semesters.map((s) => ({
      name: s.name,
      sgpa: s.sgpa.trim() ? Number(s.sgpa) : NaN,
      credits: Number(s.credits),
    })),
    {
      scaleMax,
      previousCgpa: prevCgpaStr.trim() ? Number(prevCgpaStr) : undefined,
      previousCredits: prevCreditsStr.trim() ? Number(prevCreditsStr) : undefined,
    }
  );

  const data = outcome.ok ? outcome.data : null;

  const modeSelector = (
    <CalculatorModeSelector
      label="CGPA calculation"
      value={mode}
      onChange={setMode}
      options={[
        { value: "semesters", label: "Semester grades" },
        { value: "percentage", label: "CGPA to percentage" },
      ]}
    />
  );

  if (mode === "percentage") {
    const result =
      scheme && cgpa.trim()
        ? convertCgpaToPercentage(/^\d*\.?\d+$/.test(cgpa.trim()) ? Number(cgpa) : NaN, scheme)
        : null;
    return (
      <CalculatorWorkspace
        toolbar={modeSelector}
        inputs={
          <>
            <UnitSelect
              id="cgpa-scheme"
              label="University scheme"
              value={scheme}
              onChange={(e) => setScheme(e.target.value as CgpaScheme | "")}
              options={[
                { value: "", label: "Select your scheme" },
                { value: "vtu", label: "VTU (2015, 2017, 2018)" },
                { value: "anna", label: "Anna University" },
              ]}
              hint={
                scheme === "anna"
                  ? "University Departments only, UG and PG regulations R-2015, R-2018 and R-2019."
                  : "Check the scheme on your transcript before converting."
              }
            />
            <NumericInput
              id="cgpa-convert"
              label="CGPA out of 10"
              placeholder="e.g. 8.4"
              value={cgpa}
              onChange={(e) => setCgpa(e.target.value)}
              error={result && !result.ok ? result.error : undefined}
            />
            {data && scaleMax === 10 ? (
              <button
                type="button"
                className="min-h-[44px] text-[14px] font-medium text-[var(--color-primary)] hover:underline"
                onClick={() => setCgpa(data.cgpa.toFixed(2))}
              >
                Use semester result ({data.cgpa.toFixed(2)})
              </button>
            ) : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel="Equivalent percentage"
            primaryValue={result?.ok ? `${result.data.toFixed(2)}%` : "—"}
            primarySubtext={
              scheme === "vtu"
                ? "VTU (CGPA − 0.75) × 10"
                : scheme === "anna"
                  ? "Anna University CGPA × 10"
                  : "Select a scheme and enter your CGPA."
            }
          />
        }
      />
    );
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={modeSelector}
          right={
            <UnitSelect
              id="cgpa-scale"
              label="University grade scale"
              value={scaleMaxStr}
              onChange={(e) => setScaleMaxStr(e.target.value)}
              options={[
                { value: "10.0", label: "10.0 Scale (SGPA → CGPA)" },
                { value: "4.0", label: "4.0 Scale" },
                { value: "4.3", label: "4.3 Scale" },
                { value: "5.0", label: "5.0 Scale" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Cumulative CGPA"
          primaryTone="indigo"
          primaryValue={data ? `${data.cgpa.toFixed(2)} / ${scaleMax.toFixed(1)}` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="graduation-cap"
            iconColor="#9333EA"
            title="CGPA Calculator"
            subtitle="Combine credit-weighted semester SGPAs into Cumulative GPA"
            badge={{ label: `Out of ${scaleMaxStr}`, tone: "indigo", Icon: GraduationCap }}
          />

          <div className="space-y-2">
            {semesters.map((sem, idx) => (
              <div
                key={sem.id}
                className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px] items-end gap-2 sm:grid-cols-[minmax(0,1fr)_95px_95px_44px]"
              >
                <div className="col-span-3 space-y-1 sm:col-span-1">
                  <label
                    htmlFor={`cgpa-name-${sem.id}`}
                    className="text-[12px] font-medium text-[var(--color-text-secondary)]"
                  >
                    Term {idx + 1}
                  </label>
                  <input
                    id={`cgpa-name-${sem.id}`}
                    type="text"
                    value={sem.name}
                    onChange={(e) =>
                      setSemesters((p) =>
                        p.map((s) => (s.id === sem.id ? { ...s, name: e.target.value } : s))
                      )
                    }
                    className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-2.5 text-[14px]"
                  />
                </div>
                <NumericInput
                  id={`cgpa-sgpa-${sem.id}`}
                  label="SGPA"
                  value={sem.sgpa}
                  onChange={(e) =>
                    setSemesters((p) =>
                      p.map((s) => (s.id === sem.id ? { ...s, sgpa: e.target.value } : s))
                    )
                  }
                />
                <NumericInput
                  id={`cgpa-cred-${sem.id}`}
                  label="Credits"
                  value={sem.credits}
                  onChange={(e) =>
                    setSemesters((p) =>
                      p.map((s) => (s.id === sem.id ? { ...s, credits: e.target.value } : s))
                    )
                  }
                />
                <button
                  type="button"
                  aria-label="Remove semester"
                  disabled={semesters.length <= 1}
                  onClick={() => setSemesters((p) => p.filter((s) => s.id !== sem.id))}
                  className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-error)] disabled:opacity-40"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setSemesters((p) => [
                  ...p,
                  {
                    id: String(Date.now()),
                    name: `Semester ${p.length + 1}`,
                    sgpa: "8.5",
                    credits: "20",
                  },
                ])
              }
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[13px] font-medium text-[var(--color-primary)]"
            >
              <Plus size={16} />
              <span>Add semester</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3 sm:grid-cols-2">
            <NumericInput
              id="cgpa-prev-val"
              label="Prior CGPA (optional)"
              value={prevCgpaStr}
              placeholder="e.g. 8.2"
              onChange={(e) => setPrevCgpaStr(e.target.value)}
            />
            <NumericInput
              id="cgpa-prev-cr"
              label="Prior credits (optional)"
              value={prevCreditsStr}
              placeholder="e.g. 40"
              onChange={(e) => setPrevCreditsStr(e.target.value)}
            />
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Cumulative CGPA"
          primaryTone="indigo"
          primaryValue={data ? data.cgpa.toFixed(2) : "—"}
          primaryUnit={`/ ${scaleMax.toFixed(1)}`}
          secondaryResults={
            data
              ? [
                  { label: "Total credits", value: String(data.totalCredits) },
                  { label: "Total grade points", value: data.totalQualityPoints.toFixed(2) },
                  { label: "Semesters included", value: String(data.semesterCount) },
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
