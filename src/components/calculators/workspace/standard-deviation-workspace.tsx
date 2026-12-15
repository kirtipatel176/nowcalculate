"use client";

import { useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import { parseDatasetTokens } from "@/calculators/mathematics/average";
import { calculateStandardDeviation } from "@/calculators/statistics/standard-deviation";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatNumber } from "@/lib/formatting/number";

export function StandardDeviationWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<"sample" | "population">("sample");
  const [datasetText, setDatasetText] = useState("10, 12, 23, 23, 16, 23, 21, 16");

  const parsed = parseDatasetTokens(datasetText);
  const outcome = parsed.ok ? calculateStandardDeviation(parsed.data, mode) : parsed;
  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="sd-mode"
              label="Dataset type"
              value={mode}
              onChange={(e) => setMode(e.target.value as "sample" | "population")}
              options={[
                { value: "sample", label: "Sample (s, n − 1 denominator)" },
                { value: "population", label: "Population (σ, N denominator)" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel={mode === "sample" ? "Sample SD (s)" : "Population SD (σ)"}
          primaryValue={data ? formatNumber(data.standardDeviation, 6) : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="chart-no-axes-combined"
            iconColor="#0E7490"
            title="Standard Deviation Calculator"
            subtitle="Numerically stable Welford calculation for variance and standard deviation"
            badge={{
              label: mode === "sample" ? "Sample (n−1)" : "Population (N)",
              tone: "primary",
              Icon: ChartNoAxesCombined,
            }}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="sd-dataset"
              className="block text-[13px] font-medium text-[var(--color-text-primary)]"
            >
              Dataset values (comma, space, or newline separated)
            </label>
            <textarea
              id="sd-dataset"
              rows={4}
              value={datasetText}
              onChange={(e) => setDatasetText(e.target.value)}
              className="w-full rounded-[8px] border border-[var(--color-border)] bg-white p-3 text-[15px] leading-relaxed"
            />
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={
            mode === "sample"
              ? "Sample Standard Deviation (s)"
              : "Population Standard Deviation (σ)"
          }
          primaryTone="primary"
          primaryValue={data ? formatNumber(data.standardDeviation, 6) : "—"}
          secondaryResults={
            data
              ? [
                  { label: "Variance", value: formatNumber(data.variance, 6) },
                  { label: "Mean", value: formatNumber(data.mean, 6), tone: "primary" },
                  { label: "Count (N)", value: String(data.count) },
                  {
                    label: "Sum of squared deviations",
                    value: formatNumber(data.sumOfSquaredDeviations, 6),
                  },
                ]
              : []
          }
          steps={
            data
              ? [
                  { label: "Mean (x̄)", expression: formatNumber(data.mean, 6) },
                  {
                    label: "Sum of (x − x̄)²",
                    expression: formatNumber(data.sumOfSquaredDeviations, 6),
                  },
                  {
                    label: `Variance (÷ ${mode === "sample" ? "n − 1" : "N"})`,
                    expression: `${formatNumber(data.sumOfSquaredDeviations, 4)} ÷ ${mode === "sample" ? data.count - 1 : data.count} = ${formatNumber(data.variance, 6)}`,
                  },
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
