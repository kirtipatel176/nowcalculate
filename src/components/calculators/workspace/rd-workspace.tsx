"use client";

import { useState } from "react";
import { PiggyBank } from "lucide-react";
import { calculateRd } from "@/calculators/finance/rd";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorToolbar,
  CurrencySelector,
} from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ScheduleTable } from "@/components/calculators/results/schedule-table";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import {
  formatCurrencyAmount,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";

export function RdWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [depositStr, setDepositStr] = useState("5000");
  const [rateStr, setRateStr] = useState("6.8");
  const [monthsStr, setMonthsStr] = useState("36");
  const [cpy, setCpy] = useState<4 | 12 | 1>(4);
  const [timing, setTiming] = useState<"beginning" | "end">("beginning");

  const spec = getCurrencySpec(currency);

  const outcome = calculateRd({
    monthlyDeposit: Number(depositStr),
    annualRatePercent: Number(rateStr),
    tenureMonths: Math.round(Number(monthsStr)),
    compoundingPerYear: cpy,
    depositTiming: timing,
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            left={
              <UnitSelect
                id="rd-comp"
                label="Compounding convention"
                value={String(cpy)}
                onChange={(e) => setCpy(Number(e.target.value) as 4 | 12 | 1)}
                options={[
                  { value: "4", label: "Quarterly (Standard Bank RD)" },
                  { value: "12", label: "Monthly" },
                  { value: "1", label: "Annual" },
                ]}
              />
            }
            right={<CurrencySelector id="rd-curr" value={currency} onChange={setCurrency} />}
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel="Maturity Amount"
            primaryTone="positive"
            primaryValue={data ? formatCurrencyAmount(data.maturityValue, currency) : "—"}
          />
        }
        inputs={
          <>
            <WorkspaceHeader
              icon="piggy-bank"
              iconColor="#0369A1"
              title="RD Calculator"
              subtitle="Estimate Recurring Deposit maturity with bank quarterly or monthly compounding"
              badge={{ label: "Fixed Savings", tone: "primary", Icon: PiggyBank }}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <NumericInput
                id="rd-dep"
                label="Monthly deposit"
                unit={spec.symbol}
                value={depositStr}
                onChange={(e) => setDepositStr(e.target.value)}
              />
              <NumericInput
                id="rd-rate"
                label="Annual interest rate"
                unit="%"
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
              />
              <NumericInput
                id="rd-months"
                label="Duration"
                unit="mo"
                allowDecimal={false}
                value={monthsStr}
                onChange={(e) => setMonthsStr(e.target.value)}
              />
              <UnitSelect
                id="rd-timing"
                label="Deposit timing"
                value={timing}
                onChange={(e) => setTiming(e.target.value as "beginning" | "end")}
                options={[
                  { value: "beginning", label: "Beginning of month" },
                  { value: "end", label: "End of month" },
                ]}
              />
            </div>

            {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel="Estimated Maturity Value"
            primaryTone="positive"
            primaryValue={data ? formatCurrencyAmount(data.maturityValue, currency) : "—"}
            secondaryResults={
              data
                ? [
                    {
                      label: "Total deposited",
                      value: formatCurrencyAmount(data.totalDeposited, currency),
                    },
                    {
                      label: "Total interest earned",
                      value: formatCurrencyAmount(data.totalInterest, currency),
                      tone: "positive",
                    },
                  ]
                : []
            }
            criticalNotice={criticalNotice}
          />
        }
      />

      {data && data.schedule.length > 0 ? (
        <ScheduleTable
          title="Recurring Deposit Growth Schedule"
          csvFilename="rd-growth-schedule.csv"
          columns={["Month", "Cumulative Deposit", "Accrued Interest", "Balance"]}
          rows={data.schedule.map((r) => [
            `Month ${r.month}`,
            formatCurrencyAmount(r.cumulativeDeposited, currency),
            formatCurrencyAmount(r.interestAccrued, currency),
            formatCurrencyAmount(r.balance, currency),
          ])}
        />
      ) : null}
    </div>
  );
}
