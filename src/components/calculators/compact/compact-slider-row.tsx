"use client";

import { useState, type CSSProperties } from "react";
import { ErrorMessage } from "@/components/shared/error-message";
import { InfoTooltip } from "@/components/shared/info-tooltip";
import { ParameterIcon, type ParameterIconId } from "@/config/parameter-icons";
import { formatEditableNumber } from "@/lib/calculation/currency";
import { cn } from "@/lib/utils";

interface CompactSliderRowProps {
  id: string;
  label: string;
  icon: ParameterIconId;
  value: string;
  onChangeValue: (next: string) => void;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  tooltip?: string;
  error?: string | null;
  allowDecimal?: boolean;
  formatLocale?: string;
  showMinMax?: boolean;
  minLabel?: string;
  maxLabel?: string;
  labelAddon?: React.ReactNode;
}

export function CompactSliderRow({
  id,
  label,
  icon,
  value,
  onChangeValue,
  min,
  max,
  step,
  prefix,
  suffix,
  tooltip,
  error,
  allowDecimal = true,
  formatLocale,
  showMinMax = false,
  minLabel,
  maxLabel,
  labelAddon,
}: CompactSliderRowProps) {
  const [hasEdited, setHasEdited] = useState(false);

  const rawValue = value.replaceAll(",", "");
  const numericVal = Number(rawValue);
  const clampedSliderVal = Number.isFinite(numericVal)
    ? Math.max(min, Math.min(max, numericVal))
    : min;
  const pct = max > min ? ((clampedSliderVal - min) / (max - min)) * 100 : 0;
  const errorId = error ? `${id}-error` : undefined;

  const displayValue =
    !hasEdited && formatLocale ? formatEditableNumber(rawValue, formatLocale) : rawValue;

  return (
    <div className="space-y-1">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <ParameterIcon id={icon} size={16} />
          <label
            htmlFor={id}
            className="text-[13px] font-medium leading-snug text-[var(--color-text-primary)] md:text-[14px]"
          >
            {label}
          </label>
          {labelAddon}
          {tooltip ? <InfoTooltip label={label} content={tooltip} /> : null}
        </div>

        <div
          className={cn(
            "flex min-h-[44px] w-[144px] shrink-0 items-center rounded-[8px] border bg-[var(--color-selected-bg)]/45 px-2.5 transition-colors duration-150 focus-within:border-[var(--color-primary)] focus-within:bg-[var(--color-surface)] sm:w-[162px] md:min-h-[40px]",
            error ? "border-[var(--color-error)]" : "border-[var(--color-border)]"
          )}
        >
          {prefix ? (
            <span
              aria-hidden="true"
              className="mr-1 shrink-0 text-[14px] font-medium text-[var(--color-text-secondary)]"
            >
              {prefix}
            </span>
          ) : null}
          <input
            id={id}
            type="text"
            inputMode={allowDecimal ? "decimal" : "numeric"}
            value={displayValue}
            aria-invalid={Boolean(error)}
            aria-describedby={errorId}
            onBlur={() => setHasEdited(false)}
            onChange={(e) => {
              setHasEdited(true);
              onChangeValue(e.target.value.replaceAll(",", ""));
            }}
            className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
          />
          {suffix ? (
            <span
              aria-hidden="true"
              className="ml-1 shrink-0 text-[13px] font-medium text-[var(--color-text-secondary)]"
            >
              {suffix}
            </span>
          ) : null}
        </div>
      </div>

      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={clampedSliderVal}
        style={{ "--slider-pct": `${pct}%` } as CSSProperties}
        onChange={(e) => onChangeValue(e.target.value)}
        className="calc-slider"
      />

      {showMinMax ? (
        <div className="flex justify-between text-[11px] tabular-nums text-[var(--color-text-secondary)]">
          <span>{minLabel ?? min}</span>
          <span>{maxLabel ?? max}</span>
        </div>
      ) : null}

      {error ? (
        <div id={errorId}>
          <ErrorMessage message={error} />
        </div>
      ) : null}
    </div>
  );
}
