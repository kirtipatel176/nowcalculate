"use client";

import type { CSSProperties } from "react";
import { ErrorMessage } from "@/components/shared/error-message";
import { ParameterIcon } from "@/config/parameter-icons";
import { cn } from "@/lib/utils";

interface CompactDurationRowProps {
  idPrefix: string;
  label?: string;
  yearsStr: string;
  monthsStr: string;
  onChangeYears: (next: string) => void;
  onChangeMonths: (next: string) => void;
  maxYears?: number;
  error?: string | null;
}

export function CompactDurationRow({
  idPrefix,
  label = "Duration",
  yearsStr,
  monthsStr,
  onChangeYears,
  onChangeMonths,
  maxYears = 50,
  error,
}: CompactDurationRowProps) {
  const numericYears = Number(yearsStr);
  const clampedYears = Number.isFinite(numericYears)
    ? Math.max(0, Math.min(maxYears, numericYears))
    : 0;
  const pct = maxYears > 0 ? (clampedYears / maxYears) * 100 : 0;
  const errorId = error ? `${idPrefix}-duration-error` : undefined;

  return (
    <div className="space-y-1">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <ParameterIcon id="duration" size={16} />
          <span className="text-[13px] font-medium text-[var(--color-text-primary)] md:text-[14px]">
            {label}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div
            className={cn(
              "flex min-h-[44px] w-[70px] items-center rounded-[8px] border bg-[var(--color-selected-bg)]/45 px-2 focus-within:border-[var(--color-primary)] focus-within:bg-[var(--color-surface)] sm:w-[78px] md:min-h-[40px]",
              error ? "border-[var(--color-error)]" : "border-[var(--color-border)]"
            )}
          >
            <input
              id={`${idPrefix}-years`}
              type="text"
              inputMode="numeric"
              aria-label="Years"
              aria-invalid={Boolean(error)}
              aria-describedby={errorId}
              value={yearsStr}
              onChange={(e) => onChangeYears(e.target.value)}
              className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
            />
            <span className="ml-1 shrink-0 text-[12px] font-medium text-[var(--color-text-secondary)]">
              yr
            </span>
          </div>

          <div
            className={cn(
              "flex min-h-[44px] w-[70px] items-center rounded-[8px] border bg-[var(--color-selected-bg)]/45 px-2 focus-within:border-[var(--color-primary)] focus-within:bg-[var(--color-surface)] sm:w-[78px] md:min-h-[40px]",
              error ? "border-[var(--color-error)]" : "border-[var(--color-border)]"
            )}
          >
            <input
              id={`${idPrefix}-months`}
              type="text"
              inputMode="numeric"
              aria-label="Months"
              aria-invalid={Boolean(error)}
              aria-describedby={errorId}
              value={monthsStr}
              onChange={(e) => onChangeMonths(e.target.value)}
              className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
            />
            <span className="ml-1 shrink-0 text-[12px] font-medium text-[var(--color-text-secondary)]">
              mo
            </span>
          </div>
        </div>
      </div>

      <input
        type="range"
        aria-label={`${label} years slider`}
        min={0}
        max={maxYears}
        step={1}
        value={clampedYears}
        style={{ "--slider-pct": `${pct}%` } as CSSProperties}
        onChange={(e) => onChangeYears(e.target.value)}
        className="calc-slider"
      />

      {error ? (
        <div id={errorId}>
          <ErrorMessage message={error} />
        </div>
      ) : null}
    </div>
  );
}
