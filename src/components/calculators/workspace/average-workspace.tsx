"use client";

import { useState } from "react";
import { Calculator, Plus, Trash2 } from "lucide-react";
import {
  calculateAverageStats,
  calculateWeightedAverage,
  parseDatasetTokens,
} from "@/calculators/mathematics/average";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatNumber } from "@/lib/formatting/number";

export function AverageWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<"arithmetic" | "weighted">("arithmetic");
  const [datasetText, setDatasetText] = useState("10, 20, 25, 25, 40");
  const [weightedRows, setWeightedRows] = useState([
    { id: "w1", value: "85", weight: "3" },
    { id: "w2", value: "92", weight: "4" },
    { id: "w3", value: "78", weight: "2" },
  ]);

  let primaryLabel = "Arithmetic Mean";
  let primaryValue = "—";
  let errorMsg: string | null = null;
  let secondaryResults: { label: string; value: string; tone?: "primary" }[] = [];

  if (mode === "arithmetic") {
    const parsed = parseDatasetTokens(datasetText);
    if (!parsed.ok) errorMsg = parsed.error;
    else {
      const stats = calculateAverageStats(parsed.data);
      if (stats.ok) {
        primaryValue = formatNumber(stats.data.mean, 4);
        secondaryResults = [
          { label: "Median", value: formatNumber(stats.data.median, 4), tone: "primary" },
          {
            label: "Mode",
            value:
              stats.data.modes.length > 0
                ? stats.data.modes.map((m) => formatNumber(m, 4)).join(", ")
                : "No repeated mode",
          },
          { label: "Sum", value: formatNumber(stats.data.sum, 4) },
          { label: "Count", value: String(stats.data.count) },
          {
            label: "Min / Max",
            value: `${formatNumber(stats.data.min, 4)} / ${formatNumber(stats.data.max, 4)}`,
          },
          { label: "Range", value: formatNumber(stats.data.range, 4) },
        ];
      } else errorMsg = stats.error;
    }
  } else {
    const res = calculateWeightedAverage(
      weightedRows.map((r) => ({ value: Number(r.value), weight: Number(r.weight) }))
    );
    if (res.ok) {
      primaryLabel = "Weighted Mean";
      primaryValue = formatNumber(res.data.weightedMean, 4);
      secondaryResults = [
        { label: "Total weight", value: formatNumber(res.data.totalWeight, 4) },
        { label: "Weighted sum", value: formatNumber(res.data.weightedSum, 4) },
      ];
    } else errorMsg = res.error;
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="avg-mode"
              label="Average type"
              value={mode}
              onChange={(e) => setMode(e.target.value as "arithmetic" | "weighted")}
              options={[
                { value: "arithmetic", label: "Arithmetic Mean, Median & Mode" },
                { value: "weighted", label: "Weighted Mean" },
              ]}
            />
          }
        />
      }
      mobileSummary={<MobileLiveSummary primaryLabel={primaryLabel} primaryValue={primaryValue} />}
      inputs={
        <>
          <WorkspaceHeader
            icon="calculator"
            iconColor="#2563EB"
            title="Average Calculator"
            subtitle="Compute mean, weighted average, median, mode, min, max, and range"
            badge={{
              label: mode === "arithmetic" ? "Summary Stats" : "Weighted",
              tone: "primary",
              Icon: Calculator,
            }}
          />

          {mode === "arithmetic" ? (
            <div className="space-y-1.5">
              <label
                htmlFor="avg-dataset"
                className="block text-[13px] font-medium text-[var(--color-text-primary)]"
              >
                Dataset (comma, space, or newline separated)
              </label>
              <textarea
                id="avg-dataset"
                rows={4}
                value={datasetText}
                onChange={(e) => setDatasetText(e.target.value)}
                className="w-full rounded-[8px] border border-[var(--color-border)] bg-white p-3 text-[15px] leading-relaxed"
                placeholder="e.g. 12, 15, 20, 20, 33"
              />
            </div>
          ) : (
            <div className="space-y-2">
              {weightedRows.map((row) => (
                <div key={row.id} className="grid grid-cols-[1fr_1fr_44px] items-end gap-2">
                  <NumericInput
                    id={`aw-v-${row.id}`}
                    label="Value"
                    value={row.value}
                    onChange={(e) =>
                      setWeightedRows((p) =>
                        p.map((r) => (r.id === row.id ? { ...r, value: e.target.value } : r))
                      )
                    }
                  />
                  <NumericInput
                    id={`aw-w-${row.id}`}
                    label="Weight"
                    value={row.weight}
                    onChange={(e) =>
                      setWeightedRows((p) =>
                        p.map((r) => (r.id === row.id ? { ...r, weight: e.target.value } : r))
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove row"
                    disabled={weightedRows.length <= 1}
                    onClick={() => setWeightedRows((p) => p.filter((r) => r.id !== row.id))}
                    className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-error)] disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setWeightedRows((p) => [
                    ...p,
                    { id: String(Date.now()), value: "80", weight: "1" },
                  ])
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[13px] font-medium text-[var(--color-primary)]"
              >
                <Plus size={16} />
                <span>Add value-weight pair</span>
              </button>
            </div>
          )}

          {errorMsg ? <ErrorMessage message={errorMsg} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryTone="primary"
          primaryValue={primaryValue}
          secondaryResults={secondaryResults}
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
