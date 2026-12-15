"use client";

import { useState } from "react";
import Link from "next/link";
import { EducationSectionIcon } from "@/config/parameter-icons";
import type { ReferenceLink } from "@/types/calculator";

interface CalculatorReferencesProps {
  references: readonly ReferenceLink[];
  methodologyNote: string;
  lastReviewedAt?: string;
}

export function CalculatorReferences({
  references,
  methodologyNote,
  lastReviewedAt,
}: CalculatorReferencesProps) {
  const [expanded, setExpanded] = useState(false);
  const initialCount = 3;
  const hasMore = references.length > initialCount;

  return (
    <section
      aria-labelledby="references-heading"
      className="space-y-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="references-heading" className="calc-section-heading flex items-center gap-2">
          <EducationSectionIcon id="references" />
          <span>References &amp; methodology</span>
        </h2>
        {lastReviewedAt ? (
          <span className="text-[12px] text-[var(--color-text-secondary)] tabular-nums">
            Last reviewed: {lastReviewedAt}
          </span>
        ) : null}
      </div>

      <p className="text-[12px] leading-[1.5] text-[var(--color-text-secondary)]">
        {methodologyNote}
      </p>

      {references.length > 0 ? (
        <ul className="space-y-1 text-[12px] leading-[1.5] text-[var(--color-text-secondary)]">
          {references.map((ref, idx) => (
            <li key={ref.label} className={!expanded && idx >= initialCount ? "hidden" : ""}>
              {ref.url ? (
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[var(--color-primary)] hover:underline"
                >
                  {ref.label}
                </a>
              ) : (
                <span className="font-medium text-[var(--color-text-primary)]">{ref.label}</span>
              )}
              {" — "}
              <span>{ref.source}</span>
              {ref.note ? <span> ({ref.note})</span> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {hasMore ? (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-[12px] font-medium text-[var(--color-primary)] hover:underline"
        >
          {expanded ? "Show fewer references" : `Show all ${references.length} references`}
        </button>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--color-border)] pt-2 text-[12px] text-[var(--color-text-secondary)]">
        <Link href="/methodology" className="text-[var(--color-primary)] hover:underline">
          Calculation Methodology
        </Link>
        <Link href="/report-error" className="text-[var(--color-primary)] hover:underline">
          Report an Error
        </Link>
        <Link href="/financial-disclaimer" className="hover:text-[var(--color-primary)] hover:underline">
          Financial Disclaimer
        </Link>
        <Link href="/medical-disclaimer" className="hover:text-[var(--color-primary)] hover:underline">
          Medical Disclaimer
        </Link>
      </div>
    </section>
  );
}
