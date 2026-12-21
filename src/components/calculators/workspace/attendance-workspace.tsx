"use client";

import { useState } from "react";
import { CalendarCheck, RotateCcw } from "lucide-react";
import { calculateAttendance } from "@/calculators/education/attendance";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { formatNumber } from "@/lib/formatting/number";

export function AttendanceWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [totalStr, setTotalStr] = useState("40");
  const [attendedStr, setAttendedStr] = useState("28");
  const [requiredStr, setRequiredStr] = useState("75");

  const result = calculateAttendance({
    totalClasses: totalStr.trim() ? Number(totalStr) : NaN,
    classesAttended: attendedStr.trim() ? Number(attendedStr) : NaN,
    requiredPercent: requiredStr.trim() ? Number(requiredStr) : NaN,
  });

  function handleReset() {
    setTotalStr("40");
    setAttendedStr("28");
    setRequiredStr("75");
  }

  const clampedCurrent = Math.min(100, Math.max(0, result.currentPercent));
  const clampedTarget = Math.min(100, Math.max(0, result.requiredPercent));

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
              Attendance target tracker
            </span>
          }
          right={
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[13px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Current attendance"
          primaryTone={result.meetsTarget ? "positive" : "negative"}
          primaryValue={result.valid ? `${formatNumber(result.currentPercent, 2)}%` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="calendar-check"
            iconColor="#9333EA"
            title="Attendance Calculator"
            subtitle="Track current attendance percentage and classes needed or safe to miss"
            badge={{ label: "Attendance", tone: "primary", Icon: CalendarCheck }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <NumericInput
              id="att-total"
              label="Total classes held"
              allowDecimal={false}
              value={totalStr}
              onChange={(e) => setTotalStr(e.target.value)}
            />
            <NumericInput
              id="att-attended"
              label="Classes attended"
              allowDecimal={false}
              value={attendedStr}
              onChange={(e) => setAttendedStr(e.target.value)}
            />
            <NumericInput
              id="att-required"
              label="Required attendance"
              unit="%"
              value={requiredStr}
              onChange={(e) => setRequiredStr(e.target.value)}
            />
          </div>

          {result.valid ? (
            <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <div className="mb-1.5 flex items-center justify-between text-[13px]">
                <span className="font-medium text-[var(--color-heading)]">
                  Progress toward {formatNumber(clampedTarget, 2)}% target
                </span>
                <span className="font-semibold tabular-nums text-[var(--color-heading)]">
                  {formatNumber(clampedCurrent, 1)}%
                </span>
              </div>
              <div className="relative h-3 w-full overflow-hidden rounded-full bg-[var(--color-page-bg)]">
                <div
                  className={`h-full transition-all ${
                    result.meetsTarget ? "bg-[#15803D]" : "bg-[#DC2626]"
                  }`}
                  style={{ width: `${clampedCurrent}%` }}
                />
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-[var(--color-heading)]"
                  style={{ left: `${clampedTarget}%` }}
                  aria-label={`Target ${clampedTarget}%`}
                />
              </div>
            </div>
          ) : (
            <ErrorMessage message={result.error ?? "Invalid attendance inputs."} />
          )}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Current attendance"
          primaryValue={result.valid ? `${formatNumber(result.currentPercent, 2)}%` : "—"}
          secondaryResults={
            result.valid
              ? [
                  { label: "Classes missed", value: String(result.classesMissed) },
                  {
                    label: "Consecutive classes needed",
                    value:
                      result.classesNeeded === null
                        ? "Target unreachable (100%)"
                        : String(result.classesNeeded),
                  },
                  {
                    label: "Classes you can miss",
                    value: String(result.classesCanMiss),
                  },
                  {
                    label: "Target status",
                    value: result.meetsTarget ? "On track" : "Below target",
                  },
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
