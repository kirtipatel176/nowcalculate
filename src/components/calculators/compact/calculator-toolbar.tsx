"use client";

import type { ReactNode } from "react";
import { InfoTooltip } from "@/components/shared/info-tooltip";
import { CURRENCY_OPTIONS, type CurrencyCode } from "@/lib/calculation/currency";
import { cn } from "@/lib/utils";

export interface ModeOption<T extends string> {
  value: T;
  label: string;
  tooltip?: string;
}

interface CalculatorModeSelectorProps<T extends string> {
  label: string;
  options: readonly ModeOption<T>[];
  value: T;
  onChange: (value: T) => void;
  columnsOnMobile?: 2 | 3;
}

export function CalculatorModeSelector<T extends string>({
  label,
  options,
  value,
  onChange,
  columnsOnMobile = 2,
}: CalculatorModeSelectorProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "grid w-full gap-1 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-1 sm:inline-flex sm:w-auto sm:flex-wrap sm:items-center",
        columnsOnMobile === 3 ? "grid-cols-3" : "grid-cols-2"
      )}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <div
            key={opt.value}
            className={cn(
              "flex min-h-[44px] items-center justify-center rounded-[6px] transition-colors duration-150 md:min-h-[40px]",
              active ? "bg-[var(--color-surface)] shadow-xs" : ""
            )}
          >
            <button
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.value)}
              className={cn(
                "flex min-h-[44px] w-full items-center justify-center rounded-[6px] px-2.5 py-1.5 text-center text-[13px] font-medium leading-tight transition-colors duration-150 md:min-h-[40px] md:px-3",
                active
                  ? "text-[var(--color-primary)]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              )}
            >
              <span>{opt.label}</span>
            </button>
            {opt.tooltip ? (
              <span className="pr-1">
                <InfoTooltip label={opt.label} content={opt.tooltip} />
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

interface CurrencySelectorProps {
  id: string;
  value: CurrencyCode;
  onChange: (currency: CurrencyCode) => void;
}

export function CurrencySelector({ id, value, onChange }: CurrencySelectorProps) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <label htmlFor={id} className="sr-only">
        Currency
      </label>
      <select
        id={id}
        aria-label="Currency"
        value={value}
        onChange={(e) => onChange(e.target.value as CurrencyCode)}
        className="min-h-[44px] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[13px] font-medium text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none md:min-h-[38px]"
      >
        {CURRENCY_OPTIONS.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
      <InfoTooltip
        label="Currency formatting"
        content="Currency selection changes formatting only, not the numerical amount or exchange rate."
      />
    </div>
  );
}

export function CalculatorToolbar({
  modeLabel,
  left,
  right,
}: {
  modeLabel?: string;
  left: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="order-2 w-full min-w-0 sm:order-1 sm:w-auto sm:flex-initial">{left}</div>

      {right ? (
        <div className="order-1 flex w-full flex-wrap items-center justify-between gap-2 sm:order-2 sm:w-auto sm:flex-nowrap sm:shrink-0">
          <span className="text-[13px] font-medium text-[var(--color-text-secondary)] sm:hidden">
            {modeLabel ?? "Calculation type"}
          </span>
          <div className="min-w-0 max-w-full shrink-0 sm:max-w-none">{right}</div>
        </div>
      ) : null}
    </div>
  );
}
