"use client";

import { useState } from "react";
import { ChartColumn } from "lucide-react";
import { calculateProfitMargin, type ProfitMarginMode } from "@/calculators/business/profit-margin";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorToolbar,
  CurrencySelector,
} from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import {
  formatCurrencyAmount,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";
import { formatNumber } from "@/lib/formatting/number";

export function ProfitMarginWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [mode, setMode] = useState<ProfitMarginMode>("from-cost-revenue");
  const [costStr, setCostStr] = useState("60");
  const [revStr, setRevStr] = useState("100");
  const [marginStr, setMarginStr] = useState("40");
  const [markupStr, setMarkupStr] = useState("66.67");

  const spec = getCurrencySpec(currency);

  const outcome = calculateProfitMargin({
    mode,
    cost: Number(costStr),
    revenue: Number(revStr),
    targetMarginPercent: Number(marginStr),
    targetMarkupPercent: Number(markupStr),
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="pm-mode"
              label="Calculation mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as ProfitMarginMode)}
              options={[
                { value: "from-cost-revenue", label: "From Cost & Revenue" },
                { value: "from-cost-margin", label: "Target Gross Margin %" },
                { value: "from-cost-markup", label: "Target Markup %" },
              ]}
            />
          }
          right={<CurrencySelector id="pm-curr" value={currency} onChange={setCurrency} />}
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Gross Margin"
          primaryTone="positive"
          primaryValue={data ? `${formatNumber(data.grossMarginPercent, 2)}%` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="chart-column"
            iconColor="#15803D"
            title="Profit Margin Calculator"
            subtitle="Calculate gross profit margin, markup %, and target selling price"
            badge={{ label: "Margin vs Markup", tone: "positive", Icon: ChartColumn }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <NumericInput
              id="pm-cost"
              label="Cost (COGS)"
              unit={spec.symbol}
              value={costStr}
              onChange={(e) => setCostStr(e.target.value)}
            />
            {mode === "from-cost-revenue" ? (
              <NumericInput
                id="pm-rev"
                label="Revenue / Selling price"
                unit={spec.symbol}
                value={revStr}
                onChange={(e) => setRevStr(e.target.value)}
              />
            ) : mode === "from-cost-margin" ? (
              <NumericInput
                id="pm-margin"
                label="Target gross margin"
                unit="%"
                value={marginStr}
                onChange={(e) => setMarginStr(e.target.value)}
              />
            ) : (
              <NumericInput
                id="pm-markup"
                label="Target markup"
                unit="%"
                value={markupStr}
                onChange={(e) => setMarkupStr(e.target.value)}
              />
            )}
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={
            mode === "from-cost-revenue" ? "Gross Profit Margin" : "Required Selling Price"
          }
          primaryTone={data && data.grossProfit < 0 ? "negative" : "positive"}
          primaryValue={
            data
              ? mode === "from-cost-revenue"
                ? `${formatNumber(data.grossMarginPercent, 2)}%`
                : formatCurrencyAmount(data.revenue, currency)
              : "—"
          }
          secondaryResults={
            data
              ? [
                  {
                    label: "Selling price / Revenue",
                    value: formatCurrencyAmount(data.revenue, currency),
                    tone: "primary",
                  },
                  {
                    label: "Gross profit / loss",
                    value: formatCurrencyAmount(data.grossProfit, currency),
                    tone: data.grossProfit >= 0 ? "positive" : "negative",
                  },
                  {
                    label: "Gross margin (% of revenue)",
                    value: `${formatNumber(data.grossMarginPercent, 2)}%`,
                  },
                  {
                    label: "Markup (% above cost)",
                    value: `${formatNumber(data.markupPercent, 2)}%`,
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
