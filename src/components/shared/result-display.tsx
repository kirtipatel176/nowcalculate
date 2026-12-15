"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResultDisplayProps {
  label: string;
  value: string;
  unit?: string;
  copyable?: boolean;
  className?: string;
}

export function ResultDisplay({
  label,
  value,
  unit,
  copyable = true,
  className,
}: ResultDisplayProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!value || value === "—" || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(unit ? `${value} ${unit}` : value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const canCopy = copyable && Boolean(value) && value !== "—";

  return (
    <div
      className={cn(
        "rounded-[10px] border border-[var(--color-border)] bg-[var(--color-selected-bg)] p-4",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-[13px] font-medium text-[var(--color-text-secondary)]">{label}</p>
          <p className="type-result break-all">
            {value}
            {unit ? (
              <span className="ml-2 text-[18px] font-normal text-[var(--color-text-secondary)]">
                {unit}
              </span>
            ) : null}
          </p>
        </div>
        {canCopy ? (
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? `Copied ${label}` : `Copy ${label}`}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] transition-colors duration-150 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            {copied ? (
              <Check size={18} strokeWidth={2} className="text-[var(--color-success)]" />
            ) : (
              <Copy size={18} strokeWidth={2} />
            )}
          </button>
        ) : null}
      </div>
      <span className="sr-only" aria-live="polite">
        {copied ? `${label} copied to clipboard` : ""}
      </span>
    </div>
  );
}
