"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CalculatorDisplayProps {
  expression: string;
  displayValue: string;
  error: string | null;
}

export function CalculatorDisplay({ expression, displayValue, error }: CalculatorDisplayProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (error || !displayValue || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(displayValue.replaceAll(",", ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 text-right">
          <p
            aria-label="Calculator expression"
            className="min-h-[20px] break-all text-[13px] text-[var(--color-text-secondary)] tabular-nums"
          >
            {expression || "\u00A0"}
          </p>
          <p
            aria-live="polite"
            aria-label="Calculator result"
            className={
              error
                ? "mt-1 break-words text-[22px] font-medium leading-tight text-[var(--color-error)]"
                : "mt-1 break-all text-[34px] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--color-text-primary)] tabular-nums md:text-[38px]"
            }
          >
            {error ?? displayValue}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          disabled={Boolean(error)}
          aria-label={copied ? "Result copied" : "Copy result"}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:text-[var(--color-disabled)]"
        >
          {copied ? (
            <Check size={17} strokeWidth={2} className="text-[var(--color-success)]" />
          ) : (
            <Copy size={17} strokeWidth={2} />
          )}
        </button>
      </div>
      <span className="sr-only" aria-live="polite">
        {copied ? "Calculator result copied to clipboard" : ""}
      </span>
    </div>
  );
}
