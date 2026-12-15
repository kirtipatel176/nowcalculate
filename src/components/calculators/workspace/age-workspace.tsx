"use client";

import { useState } from "react";
import { Cake } from "lucide-react";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { UnitSelect } from "@/components/shared/unit-select";
import {
  calculateExactAge,
  parseStrictDateParts,
  type Feb29Convention,
} from "@/calculators/date-and-time/age";

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function AgeWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [defaultToday] = useState(() => getLocalTodayIso());
  const [birthDate, setBirthDate] = useState("2000-01-01");
  const [targetDate, setTargetDate] = useState("2025-01-01");
  const [feb29Convention, setFeb29Convention] = useState<Feb29Convention>("feb-28");

  const birthValid = parseStrictDateParts(birthDate);
  const targetValid = parseStrictDateParts(targetDate);
  const res =
    birthValid && targetValid ? calculateExactAge(birthDate, targetDate, feb29Convention) : null;
  const data = res?.ok ? res.data : null;

  const isFeb29Birth = birthValid?.month === 2 && birthValid?.day === 29;

  const primaryValue = data ? `${data.years}y ${data.months}m ${data.days}d` : "—";

  const formattedNextBirthday = data
    ? new Date(`${data.nextBirthdayIso}T00:00:00Z`).toLocaleDateString(undefined, {
        timeZone: "UTC",
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

  return (
    <CalculatorWorkspace
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Exact age"
          primaryTone="indigo"
          primaryValue={primaryValue}
          metrics={
            data
              ? [
                  {
                    label: "Total days",
                    value: data.totalDays.toLocaleString(),
                  },
                  {
                    label: "Next birthday",
                    value: data.isBirthdayToday ? "Today!" : `${data.daysUntilNextBirthday}d`,
                    tone: "primary",
                  },
                ]
              : []
          }
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="calendar-days"
            iconColor="#7C3AED"
            title="Age Calculator"
            subtitle="See exact age in years, months, days, and next birthday"
            badge={
              data
                ? {
                    label: data.isBirthdayToday
                      ? "Happy Birthday!"
                      : `${data.daysUntilNextBirthday}d to birthday`,
                    tone: data.isBirthdayToday ? "positive" : "indigo",
                    Icon: Cake,
                  }
                : undefined
            }
          />
          <div className="space-y-1">
            <label
              htmlFor="age-birth"
              className="block text-[13px] font-medium text-[var(--color-text-primary)] md:text-[14px]"
            >
              Date of birth
            </label>
            <input
              id="age-birth"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[16px] text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none md:min-h-[40px]"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="age-target"
                className="block text-[13px] font-medium text-[var(--color-text-primary)] md:text-[14px]"
              >
                Age on date
              </label>
              <button
                type="button"
                onClick={() => setTargetDate(defaultToday)}
                className="text-[12px] font-medium text-[var(--color-primary)] hover:underline"
              >
                Use today
              </button>
            </div>
            <input
              id="age-target"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[16px] text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none md:min-h-[40px]"
            />
          </div>

          {isFeb29Birth ? (
            <UnitSelect
              id="age-feb29"
              label="Feb 29 non-leap anniversary"
              value={feb29Convention}
              onChange={(e) => setFeb29Convention(e.target.value as Feb29Convention)}
              options={[
                { value: "feb-28", label: "February 28" },
                { value: "mar-1", label: "March 1" },
              ]}
            />
          ) : null}

          {!birthValid || !targetValid ? (
            <ErrorMessage message="Enter valid Gregorian calendar dates." />
          ) : res && !res.ok ? (
            <ErrorMessage message={res.error} />
          ) : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Exact age"
          primaryTone="indigo"
          primaryValue={primaryValue}
          primarySubtext={
            data
              ? `${data.years} years, ${data.months} months, ${data.days} days · Born on ${data.birthDayOfWeek}`
              : undefined
          }
          secondaryResults={
            data
              ? [
                  {
                    label: "Completed years",
                    value: data.years.toLocaleString(),
                  },
                  {
                    label: "Completed months",
                    value: data.completedMonths.toLocaleString(),
                  },
                  {
                    label: "Weeks & remaining days",
                    value: `${data.weeks.toLocaleString()} wk, ${data.remainingDays} d`,
                  },
                  {
                    label: "Total elapsed days",
                    value: data.totalDays.toLocaleString(),
                  },
                  {
                    label: "Next birthday",
                    value: data.isBirthdayToday
                      ? "Today"
                      : `${formattedNextBirthday} (${data.daysUntilNextBirthday} days)`,
                    tone: "primary",
                  },
                ]
              : []
          }
          criticalNotice={criticalNotice}
          onReset={() => {
            setBirthDate("2000-01-01");
            setTargetDate("2025-01-01");
            setFeb29Convention("feb-28");
          }}
        />
      }
    />
  );
}
