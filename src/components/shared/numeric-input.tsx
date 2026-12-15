import type { InputHTMLAttributes } from "react";
import { InfoTooltip } from "@/components/shared/info-tooltip";
import { cn } from "@/lib/utils";

interface NumericInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "inputMode"
> {
  id: string;
  label: string;
  unit?: string;
  hint?: string;
  tooltip?: string;
  error?: string | null;
  allowDecimal?: boolean;
}

export function NumericInput({
  id,
  label,
  unit,
  hint,
  tooltip,
  error,
  allowDecimal = true,
  className,
  disabled,
  ...props
}: NumericInputProps) {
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
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          inputMode={allowDecimal ? "decimal" : "numeric"}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "min-h-[44px] w-full rounded-[8px] border bg-[var(--color-surface)] px-3 py-2 text-[16px] font-medium text-[var(--color-text-primary)] tabular-nums transition-colors duration-150 placeholder:text-[var(--color-disabled)] disabled:cursor-not-allowed disabled:bg-[var(--color-bg-page)] disabled:text-[var(--color-disabled)]",
            unit ? "pr-14" : "",
            error
              ? "border-[var(--color-error)]"
              : "border-[var(--color-border)] hover:border-[var(--color-primary)] focus:border-[var(--color-primary)]",
            className
          )}
          {...props}
        />
        {unit ? (
          <span className="pointer-events-none absolute right-3.5 text-[13px] font-medium text-[var(--color-text-secondary)]">
            {unit}
          </span>
        ) : null}
      </div>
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
