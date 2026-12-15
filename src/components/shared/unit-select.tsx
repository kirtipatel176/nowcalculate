import type { SelectHTMLAttributes } from "react";
import { InfoTooltip } from "@/components/shared/info-tooltip";
import { cn } from "@/lib/utils";

export interface UnitOption {
  value: string;
  label: string;
}

interface UnitSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  options: readonly UnitOption[];
  hint?: string;
  tooltip?: string;
  error?: string | null;
}

export function UnitSelect({
  id,
  label,
  options,
  hint,
  tooltip,
  error,
  className,
  disabled,
  ...props
}: UnitSelectProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1">
        <label
          htmlFor={id}
          className="block text-[13px] font-medium text-[var(--color-text-primary)]"
        >
          {label}
        </label>
        {tooltip ? <InfoTooltip label={label} content={tooltip} /> : null}
      </div>
      <select
        id={id}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-[44px] w-full rounded-[8px] border bg-[var(--color-surface)] px-3 py-2 text-[16px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 disabled:cursor-not-allowed disabled:bg-[var(--color-bg-page)] disabled:text-[var(--color-disabled)]",
          error
            ? "border-[var(--color-error)]"
            : "border-[var(--color-border)] hover:border-[var(--color-primary)] focus:border-[var(--color-primary)]",
          className
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={errorId} role="alert" className="text-[13px] text-[var(--color-error)]">
          {error}
        </p>
      ) : null}
      {hint && !error ? (
        <p id={hintId} className="text-[13px] text-[var(--color-text-secondary)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
