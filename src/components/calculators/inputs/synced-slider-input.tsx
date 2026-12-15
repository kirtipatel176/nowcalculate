"use client";

import { NumericInput } from "@/components/shared/numeric-input";

interface SyncedSliderInputProps {
  id: string;
  label: string;
  value: string;
  onChangeValue: (next: string) => void;
  min: number;
  max: number;
  step: number;
  unit?: string;
  hint?: string;
  tooltip?: string;
  error?: string | null;
  allowDecimal?: boolean;
  minLabel?: string;
  maxLabel?: string;
}

export function SyncedSliderInput({
  id,
  label,
  value,
  onChangeValue,
  min,
  max,
  step,
  unit,
  hint,
  tooltip,
  error,
  allowDecimal = true,
  minLabel,
  maxLabel,
}: SyncedSliderInputProps) {
  const numericVal = Number(value.replaceAll(",", ""));
  const clampedSliderVal = Number.isFinite(numericVal)
    ? Math.max(min, Math.min(max, numericVal))
    : min;

  return (
    <div className="space-y-2">
      <NumericInput
        id={id}
        label={label}
        unit={unit}
        hint={hint}
        tooltip={tooltip}
        allowDecimal={allowDecimal}
        value={value}
        onChange={(e) => onChangeValue(e.target.value)}
        error={error}
      />
      <div className="space-y-1">
        <input
          type="range"
          aria-label={`${label} slider`}
          min={min}
          max={max}
          step={step}
          value={clampedSliderVal}
          onChange={(e) => onChangeValue(e.target.value)}
          className="h-2 w-full cursor-pointer accent-[var(--color-primary)]"
        />
        <div className="flex justify-between text-[11px] text-[var(--color-text-secondary)] tabular-nums">
          <span>{minLabel ?? min}</span>
          <span>{maxLabel ?? max}</span>
        </div>
      </div>
    </div>
  );
}
