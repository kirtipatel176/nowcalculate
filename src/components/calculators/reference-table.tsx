"use client";

import { useState } from "react";
import type { ReferenceTableSpec } from "@/types/calculator";

interface ReferenceTableProps {
  table: ReferenceTableSpec;
}

export function ReferenceTable({ table }: ReferenceTableProps) {
  const initialLimit = table.initialRowsCount ?? table.rows.length;
  const hasMore = table.rows.length > initialLimit;
  const [expanded, setExpanded] = useState(false);

  return (
    <div id="reference" className="scroll-mt-20 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="calc-section-heading">{table.title}</h2>
        {hasMore ? (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="min-h-[36px] text-[13px] font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
          >
            {expanded ? "Show fewer rows" : `View full table (${table.rows.length} rows)`}
          </button>
        ) : null}
      </div>

      <div className="overflow-x-auto rounded-[8px] border border-[var(--color-border)]">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-page)] text-[var(--color-text-secondary)]">
              {table.columns.map((col) => (
                <th key={col} className="px-3 py-2 font-medium whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)]">
            {table.rows.map((row, rowIdx) => {
              const hidden = !expanded && rowIdx >= initialLimit;
              return (
                <tr key={rowIdx} className={hidden ? "hidden" : "h-[36px] md:h-[34px]"}>
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className="px-3 py-1.5 text-[var(--color-text-primary)] tabular-nums whitespace-nowrap"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
