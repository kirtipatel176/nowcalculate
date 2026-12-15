"use client";

import { useState } from "react";
import { ChartLine } from "lucide-react";
import { calculateRoi } from "@/calculators/investment/roi";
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

export function RoiWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [initialStr, setInitialStr] = useState("10000");
  const [finalStr, setFinalStr] = useState("13500");
  const [incomeStr, setIncomeStr] = useState("500");
  const [expenseStr, setExpenseStr] = useState("200");
  const [yearsStr, setYearsStr] = useState("3");

  const spec = getCurrencySpec(currency);

  const outcome = calculateRoi({
    initialInvestment: Number(initialStr),
    finalProceeds: Number(finalStr),
    additionalIncome: Number(incomeStr || "0"),
    additionalExpenses: Number(expenseStr || "0"),
    durationYears: yearsStr.trim() ? Number(yearsStr) : undefined,
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
              Total capital return
            </span>
          }
          right={<CurrencySelector id="roi-curr" value={currency} onChange={setCurrency} />}
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Return on Investment"
          primaryTone={data && data.roiPercent < 0 ? "negative" : "positive"}
          primaryValue={data ? `${formatNumber(data.roiPercent, 2)}%` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="chart-line"
            iconColor="#0369A1"
            title="ROI Calculator"
            subtitle="Measure net profit and Return on Investment percentage across costs and income"
            badge={{ label: "Total Return", tone: "primary", Icon: ChartLine }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <NumericInput
              id="roi-init"
              label="Initial investment cost"
              unit={spec.symbol}
              value={initialStr}
              onChange={(e) => setInitialStr(e.target.value)}
            />
            <NumericInput
              id="roi-final"
              label="Final proceeds / exit value"
              unit={spec.symbol}
              value={finalStr}
              onChange={(e) => setFinalStr(e.target.value)}
            />
            <NumericInput
              id="roi-inc"
              label="Additional income (dividends/rent)"
              unit={spec.symbol}
              value={incomeStr}
              onChange={(e) => setIncomeStr(e.target.value)}
            />
            <NumericInput
              id="roi-exp"
              label="Additional investment expenses"
              unit={spec.symbol}
              value={expenseStr}
              onChange={(e) => setExpenseStr(e.target.value)}
            />
            <NumericInput
              id="roi-yrs"
              label="Holding duration (optional)"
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
          primaryLabel="Return on Investment (ROI)"
          primaryTone={data && data.roiPercent < 0 ? "negative" : "positive"}
          primaryValue={data ? `${formatNumber(data.roiPercent, 2)}%` : "—"}
          secondaryResults={
            data
              ? [
                  {
                    label: "Net profit / loss",
                    value: formatCurrencyAmount(data.netProfit, currency),
                    tone: data.netProfit >= 0 ? "positive" : "negative",
                  },
                  {
                    label: "Total investment cost",
                    value: formatCurrencyAmount(data.totalInvestmentCost, currency),
                  },
                  {
                    label: "Total gross return",
                    value: formatCurrencyAmount(data.totalGrossReturn, currency),
                  },
                  ...(data.simpleAnnualizedRoiPercent !== undefined
                    ? [
                        {
                          label: "Simple annualized ROI",
                          value: `${formatNumber(data.simpleAnnualizedRoiPercent, 2)}% / yr`,
                        },
                      ]
                    : []),
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
