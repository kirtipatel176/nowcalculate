"use client";

import { useState } from "react";
import { GraduationCap, Plus, Trash2 } from "lucide-react";
import {
  calculatePointsGrade,
  calculateRequiredFinalGrade,
  calculateWeightedGrade,
} from "@/calculators/education/grade";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatNumber } from "@/lib/formatting/number";

type GradeMode = "weighted" | "points" | "final-required";

export function GradeWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<GradeMode>("weighted");
  const [weightedRows, setWeightedRows] = useState([
    { id: "1", name: "Homework", grade: "92", weight: "25" },
    { id: "2", name: "Midterm", grade: "84", weight: "35" },
    { id: "3", name: "Final Project", grade: "88", weight: "40" },
  ]);
  const [pointsRows, setPointsRows] = useState([
    { id: "1", name: "Quiz 1", earned: "45", maxPoints: "50" },
    { id: "2", name: "Lab 1", earned: "92", maxPoints: "100" },
  ]);
  const [currStr, setCurrStr] = useState("85");
  const [targetStr, setTargetStr] = useState("90");
  const [finalWtStr, setFinalWtStr] = useState("30");

  let primaryLabel = "Weighted Course Grade";
  let primaryValue = "—";
  let primaryTone: "primary" | "positive" | "negative" = "primary";
  let errorMsg: string | null = null;
  let secondaryResults: { label: string; value: string; tone?: "positive" | "negative" }[] = [];

  if (mode === "weighted") {
    const res = calculateWeightedGrade(
      weightedRows.map((r) => ({
        name: r.name,
        gradePercent: Number(r.grade),
        weight: Number(r.weight),
      }))
    );
    if (res.ok) {
      primaryValue = `${formatNumber(res.data.weightedPercent, 2)}%`;
      secondaryResults = [
        { label: "Total weight", value: `${formatNumber(res.data.totalWeight, 1)}%` },
      ];
    } else errorMsg = res.error;
  } else if (mode === "points") {
    const res = calculatePointsGrade(
      pointsRows.map((r) => ({
        name: r.name,
        earned: Number(r.earned),
        maxPoints: Number(r.maxPoints),
      }))
    );
    if (res.ok) {
      primaryLabel = "Total Points Grade";
      primaryValue = `${formatNumber(res.data.percentage, 2)}%`;
      secondaryResults = [
        { label: "Points earned", value: `${res.data.totalEarned} / ${res.data.totalMax}` },
      ];
    } else errorMsg = res.error;
  } else {
    const res = calculateRequiredFinalGrade({
      currentGradePercent: Number(currStr),
      targetGradePercent: Number(targetStr),
      finalWeightPercent: Number(finalWtStr),
    });
    if (res.ok) {
      primaryLabel = "Required Final Exam Grade";
      primaryValue = `${formatNumber(res.data.requiredFinalPercent, 2)}%`;
      primaryTone = res.data.isExceeding100
        ? "negative"
        : res.data.isAlreadyAchieved
          ? "positive"
          : "primary";
      secondaryResults = [
        {
          label: "Coursework weight",
          value: `${formatNumber(res.data.courseworkWeightPercent, 1)}%`,
        },
        ...(res.data.isExceeding100
          ? [
              {
                label: "Feasibility",
                value: "Exceeds 100% without extra credit",
                tone: "negative" as const,
              },
            ]
          : []),
      ];
    } else errorMsg = res.error;
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="grade-mode"
              label="Calculation mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as GradeMode)}
              options={[
                { value: "weighted", label: "Weighted Grade" },
                { value: "points", label: "Points-Based Grade" },
                { value: "final-required", label: "Required Final Exam Grade" },
              ]}
            />
          }
        />
      }
      mobileSummary={<MobileLiveSummary primaryLabel={primaryLabel} primaryValue={primaryValue} />}
      inputs={
        <>
          <WorkspaceHeader
            icon="graduation-cap"
            iconColor="#9333EA"
            title="Grade Calculator"
            subtitle="Compute weighted grades, total points, and needed final exam score"
            badge={{ label: "Percentage Grade", tone: "indigo", Icon: GraduationCap }}
          />

          {mode === "weighted" ? (
            <div className="space-y-2">
              {weightedRows.map((row, idx) => (
                <div key={row.id} className="grid grid-cols-[1fr_90px_90px_44px] items-end gap-2">
                  <div className="space-y-1">
                    <label
                      htmlFor={`gw-name-${row.id}`}
                      className="text-[12px] font-medium text-[var(--color-text-secondary)]"
                    >
                      Item {idx + 1}
                    </label>
                    <input
                      id={`gw-name-${row.id}`}
                      type="text"
                      value={row.name}
                      onChange={(e) =>
                        setWeightedRows((p) =>
                          p.map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r))
                        )
                      }
                      className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-2.5 text-[14px]"
                    />
                  </div>
                  <NumericInput
                    id={`gw-g-${row.id}`}
                    label="Grade %"
                    value={row.grade}
                    onChange={(e) =>
                      setWeightedRows((p) =>
                        p.map((r) => (r.id === row.id ? { ...r, grade: e.target.value } : r))
                      )
                    }
                  />
                  <NumericInput
                    id={`gw-w-${row.id}`}
                    label="Weight %"
                    value={row.weight}
                    onChange={(e) =>
                      setWeightedRows((p) =>
                        p.map((r) => (r.id === row.id ? { ...r, weight: e.target.value } : r))
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove item"
                    disabled={weightedRows.length <= 1}
                    onClick={() => setWeightedRows((p) => p.filter((r) => r.id !== row.id))}
                    className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-error)] disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setWeightedRows((p) => [
                    ...p,
                    {
                      id: String(Date.now()),
                      name: `Item ${p.length + 1}`,
                      grade: "85",
                      weight: "10",
                    },
                  ])
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[13px] font-medium text-[var(--color-primary)]"
              >
                <Plus size={16} />
                <span>Add assignment</span>
              </button>
            </div>
          ) : null}

          {mode === "points" ? (
            <div className="space-y-2">
              {pointsRows.map((row, idx) => (
                <div key={row.id} className="grid grid-cols-[1fr_90px_90px_44px] items-end gap-2">
                  <div className="space-y-1">
                    <label
                      htmlFor={`gp-name-${row.id}`}
                      className="text-[12px] font-medium text-[var(--color-text-secondary)]"
                    >
                      Item {idx + 1}
                    </label>
                    <input
                      id={`gp-name-${row.id}`}
                      type="text"
                      value={row.name}
                      onChange={(e) =>
                        setPointsRows((p) =>
                          p.map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r))
                        )
                      }
                      className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-2.5 text-[14px]"
                    />
                  </div>
                  <NumericInput
                    id={`gp-e-${row.id}`}
                    label="Earned"
                    value={row.earned}
                    onChange={(e) =>
                      setPointsRows((p) =>
                        p.map((r) => (r.id === row.id ? { ...r, earned: e.target.value } : r))
                      )
                    }
                  />
                  <NumericInput
                    id={`gp-m-${row.id}`}
                    label="Max pts"
                    value={row.maxPoints}
                    onChange={(e) =>
                      setPointsRows((p) =>
                        p.map((r) => (r.id === row.id ? { ...r, maxPoints: e.target.value } : r))
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove item"
                    disabled={pointsRows.length <= 1}
                    onClick={() => setPointsRows((p) => p.filter((r) => r.id !== row.id))}
                    className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-error)] disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setPointsRows((p) => [
                    ...p,
                    {
                      id: String(Date.now()),
                      name: `Quiz ${p.length + 1}`,
                      earned: "40",
                      maxPoints: "50",
                    },
                  ])
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[13px] font-medium text-[var(--color-primary)]"
              >
                <Plus size={16} />
                <span>Add assignment</span>
              </button>
            </div>
          ) : null}

          {mode === "final-required" ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <NumericInput
                id="gf-curr"
                label="Current grade"
                unit="%"
                value={currStr}
                onChange={(e) => setCurrStr(e.target.value)}
              />
              <NumericInput
                id="gf-targ"
                label="Target grade"
                unit="%"
                value={targetStr}
                onChange={(e) => setTargetStr(e.target.value)}
              />
              <NumericInput
                id="gf-weight"
                label="Final weight"
                unit="%"
                value={finalWtStr}
                onChange={(e) => setFinalWtStr(e.target.value)}
              />
            </div>
          ) : null}

          {errorMsg ? <ErrorMessage message={errorMsg} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryTone={primaryTone}
          primaryValue={primaryValue}
          secondaryResults={secondaryResults}
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
