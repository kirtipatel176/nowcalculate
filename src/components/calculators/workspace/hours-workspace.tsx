"use client";

import { useState } from "react";
import { Clock, Plus, Trash2 } from "lucide-react";
import { calculateWorkHours, formatMinutesHm } from "@/calculators/date-and-time/hours";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { formatNumber } from "@/lib/formatting/number";

interface ShiftDraft {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  breakMinutes: string;
  overnight: boolean;
}

export function HoursWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [shifts, setShifts] = useState<ShiftDraft[]>([
    {
      id: "s1",
      label: "Monday",
      startTime: "09:00",
      endTime: "17:30",
      breakMinutes: "30",
      overnight: false,
    },
    {
      id: "s2",
      label: "Tuesday",
      startTime: "09:00",
      endTime: "17:00",
      breakMinutes: "30",
      overnight: false,
    },
  ]);

  const outcome = calculateWorkHours(
    shifts.map((s) => ({
      label: s.label,
      startTime: s.startTime,
      endTime: s.endTime,
      breakMinutes: Number(s.breakMinutes || "0"),
      overnight: s.overnight,
    }))
  );

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Total Net Hours"
          primaryValue={data ? `${data.totalDecimalHours} hrs` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="clock"
            iconColor="#0369A1"
            title="Hours Calculator"
            subtitle="Track daily shifts, deduct unpaid breaks, handle overnight hours, and sum weekly time"
            badge={{ label: "Timecard", tone: "primary", Icon: Clock }}
          />

          <div className="space-y-2.5">
            {shifts.map((shift, idx) => (
              <div
                key={shift.id}
                className="space-y-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    aria-label={`Shift ${idx + 1} label`}
                    value={shift.label}
                    onChange={(e) =>
                      setShifts((p) =>
                        p.map((s) => (s.id === shift.id ? { ...s, label: e.target.value } : s))
                      )
                    }
                    className="h-[36px] w-[140px] rounded-[6px] border border-[var(--color-border)] bg-white px-2.5 text-[13px] font-medium"
                  />
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-[12px] text-[var(--color-text-secondary)]">
                      <input
                        type="checkbox"
                        checked={shift.overnight}
                        onChange={(e) =>
                          setShifts((p) =>
                            p.map((s) =>
                              s.id === shift.id ? { ...s, overnight: e.target.checked } : s
                            )
                          )
                        }
                      />
                      <span>Overnight</span>
                    </label>
                    <button
                      type="button"
                      aria-label="Remove shift"
                      disabled={shifts.length <= 1}
                      onClick={() => setShifts((p) => p.filter((s) => s.id !== shift.id))}
                      className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-error)] disabled:opacity-40"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div className="space-y-1">
                    <label
                      htmlFor={`hr-in-${shift.id}`}
                      className="block text-[12px] font-medium text-[var(--color-text-primary)]"
                    >
                      Clock in
                    </label>
                    <input
                      id={`hr-in-${shift.id}`}
                      type="time"
                      value={shift.startTime}
                      onChange={(e) =>
                        setShifts((p) =>
                          p.map((s) =>
                            s.id === shift.id ? { ...s, startTime: e.target.value } : s
                          )
                        )
                      }
                      className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-2.5 text-[15px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor={`hr-out-${shift.id}`}
                      className="block text-[12px] font-medium text-[var(--color-text-primary)]"
                    >
                      Clock out
                    </label>
                    <input
                      id={`hr-out-${shift.id}`}
                      type="time"
                      value={shift.endTime}
                      onChange={(e) =>
                        setShifts((p) =>
                          p.map((s) => (s.id === shift.id ? { ...s, endTime: e.target.value } : s))
                        )
                      }
                      className="h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-white px-2.5 text-[15px]"
                    />
                  </div>
                  <NumericInput
                    id={`hr-brk-${shift.id}`}
                    label="Unpaid break"
                    unit="min"
                    allowDecimal={false}
                    value={shift.breakMinutes}
                    onChange={(e) =>
                      setShifts((p) =>
                        p.map((s) =>
                          s.id === shift.id ? { ...s, breakMinutes: e.target.value } : s
                        )
                      )
                    }
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setShifts((p) => [
                  ...p,
                  {
                    id: String(Date.now()),
                    label: `Shift ${p.length + 1}`,
                    startTime: "09:00",
                    endTime: "17:00",
                    breakMinutes: "30",
                    overnight: false,
                  },
                ])
              }
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[13px] font-medium text-[var(--color-primary)]"
            >
              <Plus size={16} />
              <span>Add shift</span>
            </button>
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Total Net Working Hours"
          primaryTone="primary"
          primaryValue={data ? formatMinutesHm(data.totalNetMinutes) : "—"}
          primarySubtext={
            data ? `${formatNumber(data.totalDecimalHours, 4)} decimal hours` : undefined
          }
          secondaryResults={
            data
              ? [
                  { label: "Gross working time", value: formatMinutesHm(data.totalGrossMinutes) },
                  { label: "Total unpaid breaks", value: formatMinutesHm(data.totalBreakMinutes) },
                  {
                    label: "Decimal hours",
                    value: `${formatNumber(data.totalDecimalHours, 2)} hrs`,
                    tone: "primary",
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
