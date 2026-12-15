"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import {
  calculateBusinessDays,
  calculateDateDifference,
  calculateDateOffset,
  calculateWorkingDaysOffset,
} from "@/calculators/date-and-time/date-diff";
import { validateNumericInput } from "@/lib/validation/numeric";

type DateMode = "difference" | "add" | "subtract" | "business-days" | "working-offset";

const WEEKDAY_SHORT = [
  { id: 0, label: "Sun" },
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" },
] as const;

export function DateWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<DateMode>("difference");
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState("2025-01-31");
  const [includeEndDate, setIncludeEndDate] = useState(false);
  const [includeStartDate, setIncludeStartDate] = useState(true);

  const [yearsStr, setYearsStr] = useState("0");
  const [monthsStr, setMonthsStr] = useState("1");
  const [weeksStr, setWeeksStr] = useState("0");
  const [daysStr, setDaysStr] = useState("0");

  const [weekendDays, setWeekendDays] = useState<number[]>([0, 6]);
  const [holidaysText, setHolidaysText] = useState("");
  const [workingCountStr, setWorkingCountStr] = useState("10");
  const [workingDirection, setWorkingDirection] = useState<"add" | "subtract">("add");

  function toggleWeekend(dayId: number) {
    setWeekendDays((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId]
    );
  }

  const holidayList = holidaysText
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  let primaryLabel = "Result";
  let primaryValue = "—";
  let primarySubtext: string | undefined;
  let errorMsg: string | null = null;
  let secondaryResults: { label: string; value: string; tone?: "primary" | "positive" }[] = [];

  if (mode === "difference") {
    const res = calculateDateDifference(startDate, endDate, includeEndDate);
    if (res.ok) {
      primaryLabel = includeEndDate ? "Inclusive days" : "Elapsed days";
      primaryValue = `${res.data.totalDays.toLocaleString()} days`;
      primarySubtext = `${res.data.calendarYears} yr, ${res.data.calendarMonths} mo, ${res.data.calendarDays} d`;
      secondaryResults = [
        { label: "Elapsed days", value: res.data.elapsedDays.toLocaleString() },
        { label: "Inclusive days", value: res.data.inclusiveDays.toLocaleString() },
        {
          label: "Weeks & remaining days",
          value: `${res.data.weeks.toLocaleString()} wk, ${res.data.remainingDays} d`,
        },
        ...(res.data.isNegative ? [{ label: "Direction", value: "End date is earlier" }] : []),
      ];
    } else errorMsg = res.error;
  } else if (mode === "add" || mode === "subtract") {
    const vY = validateNumericInput(yearsStr, {
      required: true,
      allowDecimal: false,
      min: 0,
      label: "Years",
    });
    const vM = validateNumericInput(monthsStr, {
      required: true,
      allowDecimal: false,
      min: 0,
      label: "Months",
    });
    const vW = validateNumericInput(weeksStr, {
      required: true,
      allowDecimal: false,
      min: 0,
      label: "Weeks",
    });
    const vD = validateNumericInput(daysStr, {
      required: true,
      allowDecimal: false,
      min: 0,
      label: "Days",
    });
    if (vY.valid && vM.valid && vW.valid && vD.valid) {
      const res = calculateDateOffset({
        startDateIso: startDate,
        years: vY.value ?? 0,
        months: vM.value ?? 0,
        weeks: vW.value ?? 0,
        days: vD.value ?? 0,
        direction: mode,
      });
      if (res.ok) {
        primaryLabel = mode === "add" ? "Future date" : "Earlier date";
        primaryValue = res.data.resultDateIso;
        primarySubtext = res.data.dayOfWeek;
        secondaryResults = [
          { label: "Day of the week", value: res.data.dayOfWeek, tone: "primary" },
        ];
      } else errorMsg = res.error;
    } else {
      errorMsg = vY.error || vM.error || vW.error || vD.error;
    }
  } else if (mode === "business-days") {
    const res = calculateBusinessDays({
      startDateIso: startDate,
      endDateIso: endDate,
      weekendDays,
      holidays: holidayList,
      includeStartDate,
      includeEndDate,
    });
    if (res.ok) {
      primaryLabel = "Working days";
      primaryValue = `${res.data.workingDays.toLocaleString()} days`;
      secondaryResults = [
        { label: "Total calendar days", value: res.data.totalCalendarDays.toLocaleString() },
        { label: "Weekend days", value: res.data.weekendDaysCount.toLocaleString() },
        { label: "Excluded holidays", value: res.data.excludedHolidaysCount.toLocaleString() },
      ];
    } else errorMsg = res.error;
  } else if (mode === "working-offset") {
    const vCnt = validateNumericInput(workingCountStr, {
      required: true,
      allowDecimal: false,
      min: 0,
      label: "Working days",
    });
    if (vCnt.valid && vCnt.value !== null) {
      const res = calculateWorkingDaysOffset({
        startDateIso: startDate,
        workingDaysCount: vCnt.value,
        direction: workingDirection,
        weekendDays,
        holidays: holidayList,
        includeStartDate,
      });
      if (res.ok) {
        primaryLabel = "Calculated date";
        primaryValue = res.data.resultDateIso;
        primarySubtext = res.data.dayOfWeek;
        secondaryResults = [
          { label: "Day of the week", value: res.data.dayOfWeek, tone: "primary" },
        ];
      } else errorMsg = res.error;
    } else errorMsg = vCnt.error;
  }

  function handleReset() {
    setMode("difference");
    setStartDate("2025-01-01");
    setEndDate("2025-01-31");
    setIncludeEndDate(false);
    setIncludeStartDate(true);
    setYearsStr("0");
    setMonthsStr("1");
    setWeeksStr("0");
    setDaysStr("0");
    setWeekendDays([0, 6]);
    setHolidaysText("");
    setWorkingCountStr("10");
    setWorkingDirection("add");
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="date-mode"
                className="text-[13px] font-medium text-[var(--color-text-secondary)]"
              >
                Mode
              </label>
              <select
                id="date-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as DateMode)}
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[14px] font-medium text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none sm:w-auto md:min-h-[40px]"
              >
                <option value="difference">Difference between dates</option>
                <option value="add">Add to a date</option>
                <option value="subtract">Subtract from a date</option>
                <option value="business-days">Business days between dates</option>
                <option value="working-offset">Add / subtract working days</option>
              </select>
            </div>
          }
        />
      }
      mobileSummary={<MobileLiveSummary primaryLabel={primaryLabel} primaryValue={primaryValue} />}
      inputs={
        <>
          <WorkspaceHeader
            icon="calendar"
            iconColor="#DB2777"
            title="Date Calculator"
            subtitle="Count days, business days, or add and subtract dates"
            badge={{
              label:
                mode === "business-days" || mode === "working-offset"
                  ? "Business Days"
                  : "Calendar",
              tone: "primary",
              Icon: Calendar,
            }}
          />
          <div className="space-y-1">
            <label
              htmlFor="date-start"
              className="block text-[13px] font-medium text-[var(--color-text-primary)] md:text-[14px]"
            >
              {mode === "difference" || mode === "business-days" ? "Start date" : "Starting date"}
            </label>
            <input
              id="date-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[16px] text-[var(--color-text-primary)] md:min-h-[40px]"
            />
          </div>

          {mode === "difference" || mode === "business-days" ? (
            <div className="space-y-1">
              <label
                htmlFor="date-end"
                className="block text-[13px] font-medium text-[var(--color-text-primary)] md:text-[14px]"
              >
                End date
              </label>
              <input
                id="date-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[16px] text-[var(--color-text-primary)] md:min-h-[40px]"
              />
            </div>
          ) : null}

          {mode === "add" || mode === "subtract" ? (
            <div className="grid grid-cols-2 gap-2.5">
              <NumericInput
                id="date-offset-years"
                label="Years"
                allowDecimal={false}
                value={yearsStr}
                onChange={(e) => setYearsStr(e.target.value)}
              />
              <NumericInput
                id="date-offset-months"
                label="Months"
                allowDecimal={false}
                value={monthsStr}
                onChange={(e) => setMonthsStr(e.target.value)}
              />
              <NumericInput
                id="date-offset-weeks"
                label="Weeks"
                allowDecimal={false}
                value={weeksStr}
                onChange={(e) => setWeeksStr(e.target.value)}
              />
              <NumericInput
                id="date-offset-days"
                label="Days"
                allowDecimal={false}
                value={daysStr}
                onChange={(e) => setDaysStr(e.target.value)}
              />
            </div>
          ) : null}

          {mode === "working-offset" ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <NumericInput
                id="date-working-count"
                label="Working days"
                allowDecimal={false}
                value={workingCountStr}
                onChange={(e) => setWorkingCountStr(e.target.value)}
              />
              <div className="space-y-1">
                <label
                  htmlFor="date-working-dir"
                  className="block text-[13px] font-medium text-[var(--color-text-primary)]"
                >
                  Direction
                </label>
                <select
                  id="date-working-dir"
                  value={workingDirection}
                  onChange={(e) => setWorkingDirection(e.target.value as "add" | "subtract")}
                  className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[14px] text-[var(--color-text-primary)] md:min-h-[40px]"
                >
                  <option value="add">Add working days</option>
                  <option value="subtract">Subtract working days</option>
                </select>
              </div>
            </div>
          ) : null}

          {mode === "difference" || mode === "business-days" || mode === "working-offset" ? (
            <div className="flex flex-wrap gap-4 pt-1">
              {mode === "business-days" || mode === "working-offset" ? (
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-[13px] text-[var(--color-text-primary)]">
                  <input
                    type="checkbox"
                    checked={includeStartDate}
                    onChange={(e) => setIncludeStartDate(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  <span>Include start date</span>
                </label>
              ) : null}
              {mode === "difference" || mode === "business-days" ? (
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-[13px] text-[var(--color-text-primary)]">
                  <input
                    type="checkbox"
                    checked={includeEndDate}
                    onChange={(e) => setIncludeEndDate(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  <span>Include end date</span>
                </label>
              ) : null}
            </div>
          ) : null}

          {mode === "business-days" || mode === "working-offset" ? (
            <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
              <div>
                <p className="text-[12px] font-semibold text-[var(--color-text-secondary)]">
                  Weekend days (default: Sun, Sat)
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {WEEKDAY_SHORT.map((d) => {
                    const active = weekendDays.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleWeekend(d.id)}
                        className={`min-h-[36px] rounded-[6px] border px-2.5 text-[12px] font-medium ${
                          active
                            ? "border-[var(--color-primary)] bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
                            : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]"
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="date-holidays"
                  className="block text-[12px] font-semibold text-[var(--color-text-secondary)]"
                >
                  Optional holiday dates (YYYY-MM-DD, comma or newline separated)
                </label>
                <input
                  id="date-holidays"
                  type="text"
                  placeholder="e.g. 2025-01-26, 2025-08-15"
                  value={holidaysText}
                  onChange={(e) => setHolidaysText(e.target.value)}
                  className="min-h-[40px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[14px] text-[var(--color-text-primary)]"
                />
              </div>
            </div>
          ) : null}

          {errorMsg ? <ErrorMessage message={errorMsg} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryTone="primary"
          primaryValue={primaryValue}
          primarySubtext={primarySubtext}
          secondaryResults={secondaryResults}
          criticalNotice={criticalNotice}
          onReset={handleReset}
        />
      }
    />
  );
}
