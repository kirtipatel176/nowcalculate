"use client";

import { useState, type ReactNode } from "react";
import { AlertTriangle, Check, Copy, RotateCcw } from "lucide-react";
import { CalculationSteps } from "@/components/calculators/calculation-steps";
import type { CalculationStepItem } from "@/types/calculator";

export interface SecondaryResultItem {
  label: string;
  value: string;
  unit?: string;
  tone?: "default" | "primary" | "positive" | "negative" | "warning" | "indigo";
}

export interface BreakdownSegment {
  label: string;
  valueText: string;
  percent: number;
  color: string;
}

interface CalculatorResultProps {
  primaryLabel: string;
  primaryValue: string;
  primaryUnit?: string;
  primarySubtext?: string;
  primaryTone?: "default" | "primary" | "positive" | "negative" | "indigo";
  secondaryResults?: readonly SecondaryResultItem[];
  breakdownSegments?: readonly BreakdownSegment[];
  customVisual?: ReactNode;
  steps?: readonly CalculationStepItem[];
  criticalNotice?: string;
  onReset?: () => void;
}

const TONE_TEXT_CLASS: Record<NonNullable<SecondaryResultItem["tone"]>, string> = {
  default: "text-[var(--color-text-primary)]",
  primary: "text-[var(--color-primary)]",
  positive: "text-[var(--color-success)]",
  negative: "text-[var(--color-error)]",
  warning: "text-[var(--color-warning)]",
  indigo: "text-[#4F46E5]",
};

export function CalculatorResult({
  primaryLabel,
  primaryValue,
  primaryUnit,
  primarySubtext,
  primaryTone = "default",
  secondaryResults = [],
  breakdownSegments = [],
  customVisual,
  steps = [],
  criticalNotice,
  onReset,
}: CalculatorResultProps) {
  const [copied, setCopied] = useState(false);
  const canCopy = Boolean(primaryValue) && primaryValue !== "—";

  async function handleCopy() {
    if (!canCopy || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(
        primaryUnit ? `${primaryValue} ${primaryUnit}` : primaryValue
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-3">
      {/* Primary result surface */}
      <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-selected-bg)] p-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="min-w-[160px] flex-1">
            <p className="text-[13px] font-medium text-[var(--color-text-secondary)]">
              {primaryLabel}
            </p>
            <p
              aria-live="polite"
              className={`calc-primary-result mt-1 break-words ${TONE_TEXT_CLASS[primaryTone]}`}
            >
              {primaryValue}
              {primaryUnit ? (
                <span className="ml-1.5 text-[15px] font-normal whitespace-nowrap text-[var(--color-text-secondary)]">
                  {primaryUnit}
                </span>
              ) : null}
            </p>
            {primarySubtext ? (
              <p className="mt-1 text-[13px] font-medium text-[var(--color-primary)]">
                {primarySubtext}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {canCopy ? (
              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? `Copied ${primaryLabel}` : `Copy ${primaryLabel}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[12px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              >
                {copied ? (
                  <Check size={15} strokeWidth={2} className="text-[var(--color-success)]" />
                ) : (
                  <Copy size={15} strokeWidth={2} />
                )}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            ) : null}
            {onReset ? (
              <button
                type="button"
                onClick={onReset}
                aria-label="Reset inputs"
                className="inline-flex min-h-[44px] items-center gap-1 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[12px] font-medium text-[var(--color-text-secondary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:text-[var(--color-text-primary)]"
              >
                <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
                <span>Reset</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Stacked bar proportion visual when provided */}
      {breakdownSegments.length > 0 ? (
        <div className="space-y-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
          <div className="flex h-2.5 w-full overflow-hidden rounded-[4px] bg-[var(--color-bg-page)]">
            {breakdownSegments.map((seg) => (
              <div
                key={seg.label}
                style={{
                  width: `${Math.max(0, Math.min(100, seg.percent))}%`,
                  backgroundColor: seg.color,
                }}
                title={`${seg.label}: ${seg.valueText}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--color-text-secondary)]">
            {breakdownSegments.map((seg) => (
              <span key={seg.label} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: seg.color }}
                  className="inline-block h-2.5 w-2.5 rounded-[2px]"
                />
                <span>
                  {seg.label}:{" "}
                  <strong className="font-medium text-[var(--color-text-primary)] tabular-nums">
                    {seg.valueText}
                  </strong>
                </span>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {customVisual}

      {/* Compact financial breakdown with thin dividers */}
      {secondaryResults.length > 0 ? (
        <div className="divide-y divide-[var(--color-border)] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)]">
          {secondaryResults.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
                {item.label}
              </span>
              <span
                className={`text-[15px] font-semibold tabular-nums break-words text-right ${
                  TONE_TEXT_CLASS[item.tone ?? "default"]
                }`}
              >
                {item.value}
                {item.unit ? (
                  <span className="ml-1 text-[12px] font-normal text-[var(--color-text-secondary)]">
                    {item.unit}
                  </span>
                ) : null}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {/* Deterministic expandable calculation steps */}
      {steps.length > 0 ? <CalculationSteps steps={steps} /> : null}

      {/* Visible limitation / screening notice near results */}
      {criticalNotice ? (
        <div className="flex items-start gap-2 rounded-[8px] border border-[var(--color-border)] bg-[#FFFBEB] px-3 py-2 text-[12px] leading-[1.45] text-[var(--color-warning)]">
          <AlertTriangle size={15} strokeWidth={2} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>{criticalNotice}</span>
        </div>
      ) : null}
    </div>
  );
}
