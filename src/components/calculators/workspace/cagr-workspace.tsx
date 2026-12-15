"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { calculateCagr } from "@/calculators/investment/cagr";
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
import {
  formatCurrencyAmount,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";
import { formatNumber } from "@/lib/formatting/number";

export function CagrWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [beginStr, setBeginStr] = useState("10000");
  const [endStr, setEndStr] = useState("19671.51");
  const [yearsStr, setYearsStr] = useState("7");

  const spec = getCurrencySpec(currency);

  const outcome = calculateCagr({
    beginningValue: Number(beginStr),
    endingValue: Number(endStr),
    durationYears: Number(yearsStr),
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
              Single lump-sum growth period
            </span>
          }
          right={<CurrencySelector id="cagr-curr" value={currency} onChange={setCurrency} />}
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="CAGR"
          primaryTone={data && data.cagrPercent < 0 ? "negative" : "indigo"}
          primaryValue={data ? `${formatNumber(data.cagrPercent, 2)}%` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="trending-up"
            iconColor="#4F46E5"
            title="CAGR Calculator"
            subtitle="Compute Compound Annual Growth Rate between starting and ending value"
            badge={{ label: "Smoothed Annual Rate", tone: "indigo", Icon: TrendingUp }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <NumericInput
              id="cagr-begin"
              label="Beginning value"
              unit={spec.symbol}
              value={beginStr}
              onChange={(e) => setBeginStr(e.target.value)}
            />
            <NumericInput
              id="cagr-end"
              label="Ending value"
              unit={spec.symbol}
              value={endStr}
              onChange={(e) => setEndStr(e.target.value)}
            />
            <NumericInput
              id="cagr-years"
              label="Duration"
              unit="yr"
              value={yearsStr}
              onChange={(e) => setYearsStr(e.target.value)}
            />
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Compound Annual Growth Rate (CAGR)"
          primaryTone={data && data.cagrPercent < 0 ? "negative" : "indigo"}
          primaryValue={data ? `${formatNumber(data.cagrPercent, 2)}%` : "—"}
          primarySubtext="Smoothed annual return assuming zero intermediate cash flows"
          secondaryResults={
            data
              ? [
                  {
                    label: "Total cumulative return",
                    value: `${formatNumber(data.totalReturnPercent, 2)}%`,
                    tone: data.totalReturnPercent >= 0 ? "positive" : "negative",
                  },
                  { label: "Growth multiple", value: `${formatNumber(data.growthMultiple, 3)}×` },
                  {
                    label: "Absolute gain / loss",
                    value: formatCurrencyAmount(Number(endStr) - Number(beginStr), currency),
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
