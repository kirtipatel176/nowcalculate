"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { CalculationStepItem } from "@/types/calculator";

interface CalculationStepsProps {
  steps: readonly CalculationStepItem[];
  defaultOpen?: boolean;
}

export function CalculationSteps({ steps, defaultOpen = false }: CalculationStepsProps) {
  const [open, setOpen] = useState(defaultOpen);

  if (steps.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px] font-medium text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
      >
        <span>Calculation steps</span>
        {open ? (
          <ChevronUp size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        ) : (
          <ChevronDown size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        )}
      </button>

      {open ? (
        <ol className="space-y-1.5 border-t border-[var(--color-border)] px-3 py-2.5 text-[13px]">
          {steps.map((step, idx) => (
            <li
              key={`${idx}-${step.label}`}
              className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3"
            >
              <span className="text-[var(--color-text-secondary)]">
                {idx + 1}. {step.label}
              </span>
              <span className="font-mono text-[13px] font-medium text-[var(--color-text-primary)] tabular-nums">
                {step.expression}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
