"use client";

import { useState } from "react";
import { Download } from "lucide-react";

interface ScheduleTableProps {
  title: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  csvFilename: string;
  initialRowsCount?: number;
}

function escapeCsvCell(cell: string): string {
  if (cell.includes(",") || cell.includes('"') || cell.includes("\n")) {
    return `"${cell.replaceAll('"', '""')}"`;
  }
  return cell;
}

export function ScheduleTable({
  title,
  columns,
  rows,
  csvFilename,
  initialRowsCount = 12,
}: ScheduleTableProps) {
  const [expanded, setExpanded] = useState(false);

  if (rows.length === 0) {
    return null;
  }

  const hasMore = rows.length > initialRowsCount;
  const visibleRows = expanded ? rows : rows.slice(0, initialRowsCount);

  function handleExportCsv() {
    const headerLine = columns.map(escapeCsvCell).join(",");
    const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(","));
    const csvContent = [headerLine, ...bodyLines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", csvFilename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-2.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="calc-section-heading">{title}</h3>
        <div className="flex items-center gap-2">
          {hasMore ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="min-h-[36px] rounded-[8px] border border-[var(--color-border)] px-3 text-[12px] font-medium text-[var(--color-primary)] hover:border-[var(--color-primary)]"
            >
              {expanded ? "Show fewer rows" : `View all ${rows.length} rows`}
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[12px] font-medium text-[var(--color-text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            <Download size={14} strokeWidth={2} aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[8px] border border-[var(--color-border)]">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-page)] text-[var(--color-text-secondary)]">
              {columns.map((col) => (
                <th key={col} className="px-3 py-2 font-medium whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)]">
            {visibleRows.map((row, rIdx) => (
              <tr key={rIdx} className="h-[36px] md:h-[34px]">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className="px-3 py-1.5 text-[var(--color-text-primary)] tabular-nums whitespace-nowrap"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
