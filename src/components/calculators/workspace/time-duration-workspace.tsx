"use client";

import { useState } from "react";
import { Timer } from "lucide-react";
import { calculateTimeDuration } from "@/calculators/date-and-time/time-duration";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { formatNumber } from "@/lib/formatting/number";

export function TimeDurationWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [startTime, setStartTime] = useState("08:30:00");
  const [endTime, setEndTime] = useState("17:45:30");
  const [useDates, setUseDates] = useState(false);
  const [startDate, setStartDate] = useState("2026-12-15");
  const [endDate, setEndDate] = useState("2026-12-15");
  const [overnight, setOvernight] = useState(true);

  const outcome = calculateTimeDuration({
    startTime,
    endTime,
    startDateIso: useDates ? startDate : undefined,
    endDateIso: useDates ? endDate : undefined,
    overnightWrap: overnight,
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Elapsed Duration"
          primaryValue={data ? data.formattedHms : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="timer"
            iconColor="#7C3AED"
            title="Time Duration Calculator"
            subtitle="Measure exact hours, minutes, and seconds between two timestamps"
            badge={{ label: "HH:MM:SS", tone: "indigo", Icon: Timer }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="td-start"
                className="block text-[13px] font-medium text-[var(--color-text-primary)]"
              >
                Start time (24h HH:MM:SS)
              </label>
              <input
                id="td-start"
                type="time"
                step="1"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[16px]"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="td-end"
                className="block text-[13px] font-medium text-[var(--color-text-primary)]"
              >
                End time (24h HH:MM:SS)
              </label>
              <input
                id="td-end"
                type="time"
                step="1"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[16px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="inline-flex min-h-[44px] items-center gap-2 text-[13px] text-[var(--color-text-primary)]">
              <input
                type="checkbox"
                checked={useDates}
                onChange={(e) => setUseDates(e.target.checked)}
              />
              <span>Include start/end dates</span>
            </label>
            {!useDates ? (
              <label className="inline-flex min-h-[44px] items-center gap-2 text-[13px] text-[var(--color-text-primary)]">
                <input
                  type="checkbox"
                  checked={overnight}
                  onChange={(e) => setOvernight(e.target.checked)}
                />
                <span>Overnight wrap past midnight</span>
              </label>
            ) : null}
          </div>

          {useDates ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="td-sdate" className="block text-[13px] font-medium">
                  Start date
                </label>
                <input
                  id="td-sdate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[16px]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="td-edate" className="block text-[13px] font-medium">
                  End date
                </label>
                <input
                  id="td-edate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[16px]"
                />
              </div>
            </div>
          ) : null}

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Elapsed Duration"
          primaryTone="indigo"
          primaryValue={data ? `${data.hours}h ${data.minutes}m ${data.seconds}s` : "—"}
          primarySubtext={data ? `Total seconds: ${data.totalSeconds.toLocaleString()}` : undefined}
          secondaryResults={
            data
              ? [
                  { label: "HH:MM:SS", value: data.formattedHms },
                  {
                    label: "Decimal hours",
                    value: `${formatNumber(data.decimalHours, 4)} hrs`,
                    tone: "primary",
                  },
                  {
                    label: "Decimal minutes",
                    value: `${formatNumber(data.decimalMinutes, 2)} min`,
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
