"use client";

export interface MobileSummaryMetric {
  label: string;
  value: string;
  tone?: "default" | "primary" | "positive" | "negative" | "warning" | "indigo";
}

interface MobileLiveSummaryProps {
  primaryLabel: string;
  primaryValue: string;
  primaryTone?: "default" | "primary" | "positive" | "negative" | "indigo";
  metrics?: readonly MobileSummaryMetric[];
}

const TONE_CLASS: Record<NonNullable<MobileSummaryMetric["tone"]>, string> = {
  default: "text-[var(--color-text-primary)]",
  primary: "text-[var(--color-primary)]",
  positive: "text-[var(--color-success)]",
  negative: "text-[var(--color-error)]",
  warning: "text-[var(--color-warning)]",
  indigo: "text-[#4F46E5]",
};

export function MobileLiveSummary({
  primaryLabel,
  primaryValue,
  primaryTone = "primary",
  metrics = [],
}: MobileLiveSummaryProps) {
  return (
    <div
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-selected-bg)] px-3 py-2"
    >
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-[var(--color-text-secondary)]">{primaryLabel}</p>
        <p
          className={`text-[24px] font-semibold leading-tight tracking-[-0.02em] tabular-nums ${TONE_CLASS[primaryTone]}`}
        >
          {primaryValue}
        </p>
      </div>

      {metrics.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-right">
          {metrics.map((m) => (
            <div key={m.label}>
              <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                {m.label}
              </p>
              <p
                className={`text-[13px] font-semibold tabular-nums ${TONE_CLASS[m.tone ?? "default"]}`}
              >
                {m.value}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
