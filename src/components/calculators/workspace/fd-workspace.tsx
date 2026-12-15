"use client";

import { useState } from "react";
import { Wallet } from "lucide-react";
import { calculateFd } from "@/calculators/finance/fd";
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

export function FdWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [principalStr, setPrincipalStr] = useState("100000");
  const [rateStr, setRateStr] = useState("7");
  const [yearsStr, setYearsStr] = useState("5");
  const [cpy, setCpy] = useState<1 | 2 | 4 | 12>(4);
  const [payoutMode, setPayoutMode] = useState<"cumulative" | "monthly" | "quarterly">(
    "cumulative"
  );

  const spec = getCurrencySpec(currency);

  const outcome = calculateFd({
    principal: Number(principalStr),
    annualRatePercent: Number(rateStr),
    tenureYears: Number(yearsStr),
    compoundingPerYear: cpy,
    payoutMode,
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            left={
              <UnitSelect
                id="fd-payout"
                label="FD type"
                value={payoutMode}
                onChange={(e) =>
                  setPayoutMode(e.target.value as "cumulative" | "monthly" | "quarterly")
                }
                options={[
                  { value: "cumulative", label: "Cumulative (Reinvested)" },
                  { value: "monthly", label: "Monthly Interest Payout" },
                  { value: "quarterly", label: "Quarterly Interest Payout" },
                ]}
              />
            }
            right={<CurrencySelector id="fd-curr" value={currency} onChange={setCurrency} />}
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel={payoutMode === "cumulative" ? "Maturity Value" : "Periodic Payout"}
            primaryTone="positive"
            primaryValue={
              data
                ? formatCurrencyAmount(
                    payoutMode === "cumulative" ? data.maturityValue : data.periodicPayout,
                    currency
                  )
                : "—"
            }
          />
        }
        inputs={
          <>
            <WorkspaceHeader
              icon="wallet"
              iconColor="#B45309"
              title="FD Calculator"
              subtitle="Calculate cumulative Fixed Deposit maturity or periodic interest payout"
              badge={{
                label: payoutMode === "cumulative" ? "Cumulative" : "Interest Payout",
                tone: "warning",
                Icon: Wallet,
              }}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <NumericInput
                id="fd-prin"
                label="Deposit principal"
                unit={spec.symbol}
                value={principalStr}
                onChange={(e) => setPrincipalStr(e.target.value)}
              />
              <NumericInput
                id="fd-rate"
                label="Annual interest rate"
                unit="%"
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
              />
              <NumericInput
                id="fd-years"
                label="Tenure"
                unit="yr"
                value={yearsStr}
                onChange={(e) => setYearsStr(e.target.value)}
              />
              {payoutMode === "cumulative" ? (
                <UnitSelect
                  id="fd-comp"
                  label="Compounding frequency"
                  value={String(cpy)}
                  onChange={(e) => setCpy(Number(e.target.value) as 1 | 2 | 4 | 12)}
                  options={[
                    { value: "4", label: "Quarterly (Standard)" },
                    { value: "12", label: "Monthly" },
                    { value: "2", label: "Semiannual" },
                    { value: "1", label: "Annual" },
                  ]}
                />
              ) : null}
            </div>

            {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel={
              payoutMode === "cumulative"
                ? "Estimated Maturity Value"
                : `${payoutMode === "monthly" ? "Monthly" : "Quarterly"} Interest Payout`
            }
            primaryTone="positive"
            primaryValue={
              data
                ? formatCurrencyAmount(
                    payoutMode === "cumulative" ? data.maturityValue : data.periodicPayout,
                    currency
                  )
                : "—"
            }
            primarySubtext={
              data
                ? `Effective annual yield: ${data.effectiveAnnualYieldPercent.toFixed(2)}%`
                : undefined
            }
            secondaryResults={
              data
                ? [
                    {
                      label: "Principal deposited",
                      value: formatCurrencyAmount(data.principal, currency),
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
          title="Annual Fixed Deposit Schedule"
          csvFilename="fd-schedule.csv"
          columns={["Year", "Opening", "Interest", "Closing"]}
          rows={data.schedule.map((r) => [
            `Year ${r.year}`,
            formatCurrencyAmount(r.openingBalance, currency),
            formatCurrencyAmount(r.interestEarned, currency),
            formatCurrencyAmount(r.closingBalance, currency),
          ])}
        />
      ) : null}
    </div>
  );
}
