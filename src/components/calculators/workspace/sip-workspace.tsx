"use client";

import { useState } from "react";
import { ChartLine } from "lucide-react";
import type { ContributionFrequency } from "@/calculators/investment/compound-interest/types";
import { calculateSip } from "@/calculators/investment/sip";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CompoundGrowthChart } from "@/components/calculators/charts/lazy-financial-charts";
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
import { parseStrictNumericInput } from "@/lib/calculation/validation";

export function SipWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [amountStr, setAmountStr] = useState("10000");
  const [frequency, setFrequency] = useState<ContributionFrequency>("monthly");
  const [rateStr, setRateStr] = useState("12");
  const [returnConv, setReturnConv] = useState<"nominal" | "effective">("nominal");
  const [yearsStr, setYearsStr] = useState("10");
  const [timing, setTiming] = useState<"end" | "beginning">("beginning");
  const [stepUpStr, setStepUpStr] = useState("0");
  const [inflationStr, setInflationStr] = useState("0");

  const spec = getCurrencySpec(currency);

  const vAmt = parseStrictNumericInput(amountStr, {
    label: "SIP Amount",
    min: 1,
    max: 100_000_000,
  });
  const vRate = parseStrictNumericInput(rateStr, {
    label: "Expected Return",
    min: -99,
    max: 200,
    allowNegative: true,
  });
  const vYears = parseStrictNumericInput(yearsStr, {
    label: "Duration",
    min: 1,
    max: 80,
    allowDecimal: false,
  });
  const vStep = parseStrictNumericInput(stepUpStr, { label: "Annual Step-up", min: 0, max: 100 });
  const vInf = parseStrictNumericInput(inflationStr, { label: "Inflation Rate", min: 0, max: 100 });

  const outcome =
    vAmt.valid && vRate.valid && vYears.valid && vStep.valid && vInf.valid
      ? calculateSip({
          regularInvestment: vAmt.value,
          frequency,
          expectedAnnualReturnPercent: vRate.value,
          returnConvention: returnConv,
          durationYears: vYears.value,
          contributionTiming: timing,
          annualStepUpPercent: vStep.value,
          inflationRatePercent: vInf.value,
          currency,
        })
      : null;

  const data = outcome && outcome.ok ? outcome.data : null;

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            left={
              <UnitSelect
                id="sip-freq"
                label="Investment frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as ContributionFrequency)}
                options={[
                  { value: "monthly", label: "Monthly SIP" },
                  { value: "quarterly", label: "Quarterly SIP" },
                  { value: "semiannual", label: "Semiannual SIP" },
                  { value: "annual", label: "Annual SIP" },
                ]}
              />
            }
            right={<CurrencySelector id="sip-curr" value={currency} onChange={setCurrency} />}
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel="Estimated Value"
            primaryTone="positive"
            primaryValue={data ? formatCurrencyAmount(data.finalValue, currency) : "—"}
          />
        }
        inputs={
          <>
            <WorkspaceHeader
              icon="chart-line"
              iconColor="#15803D"
              title="SIP Calculator"
              subtitle="Project Systematic Investment Plan wealth with optional step-up and inflation"
              badge={{ label: "Projection Only", tone: "positive", Icon: ChartLine }}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <NumericInput
                id="sip-amt"
                label="Regular investment"
                unit={spec.symbol}
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                error={!vAmt.valid ? vAmt.error : null}
              />
              <NumericInput
                id="sip-rate"
                label="Expected return (p.a.)"
                unit="%"
                value={rateStr}
                onChange={(e) => setRateStr(e.target.value)}
                error={!vRate.valid ? vRate.error : null}
              />
              <UnitSelect
                id="sip-conv"
                label="Return rate convention"
                value={returnConv}
                onChange={(e) => setReturnConv(e.target.value as "nominal" | "effective")}
                options={[
                  { value: "nominal", label: "Nominal annual rate" },
                  { value: "effective", label: "Effective annual return (EAR)" },
                ]}
              />
              <NumericInput
                id="sip-years"
                label="Duration"
                unit="yr"
                allowDecimal={false}
                value={yearsStr}
                onChange={(e) => setYearsStr(e.target.value)}
                error={!vYears.valid ? vYears.error : null}
              />
              <UnitSelect
                id="sip-timing"
                label="Contribution timing"
                value={timing}
                onChange={(e) => setTiming(e.target.value as "end" | "beginning")}
                options={[
                  { value: "beginning", label: "Beginning of period (Annuity Due)" },
                  { value: "end", label: "End of period (Ordinary)" },
                ]}
              />
              <NumericInput
                id="sip-stepup"
                label="Annual step-up (optional)"
                unit="%"
                value={stepUpStr}
                onChange={(e) => setStepUpStr(e.target.value)}
                error={!vStep.valid ? vStep.error : null}
              />
              <NumericInput
                id="sip-inf"
                label="Expected inflation (optional)"
                unit="%"
                value={inflationStr}
                onChange={(e) => setInflationStr(e.target.value)}
                error={!vInf.valid ? vInf.error : null}
              />
            </div>

            {outcome && !outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel="Estimated Final Value (Not Guaranteed)"
            primaryTone="positive"
            primaryValue={data ? formatCurrencyAmount(data.finalValue, currency) : "—"}
            primarySubtext={
              data
                ? `Effective annual return: ${data.effectiveAnnualReturnPercent.toFixed(2)}%`
                : undefined
            }
            secondaryResults={
              data
                ? [
                    {
                      label: "Total invested",
                      value: formatCurrencyAmount(data.totalInvested, currency),
                    },
                    {
                      label: "Estimated wealth gain",
                      value: formatCurrencyAmount(data.estimatedGrowth, currency),
                      tone: data.estimatedGrowth >= 0 ? "positive" : "negative",
                    },
                    ...(Number(inflationStr) > 0
                      ? [
                          {
                            label: "Inflation-adjusted value",
                            value: formatCurrencyAmount(data.inflationAdjustedValue, currency),
                            tone: "primary" as const,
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

      {data && data.annualSchedule.length > 0 ? (
        <div className="space-y-4">
          <CompoundGrowthChart
            currency={currency}
            showInflation={Number(inflationStr) > 0}
            data={data.annualSchedule.map((row) => ({
              yearLabel: `Yr ${row.year}`,
              nominal: row.endingBalance,
              contributions: row.cumulativeContributions,
              real: row.inflationAdjustedBalance,
            }))}
          />

          <ScheduleTable
            title="Annual SIP Investment Growth Schedule"
            csvFilename="sip-growth-schedule.csv"
            columns={["Year", "Yearly Invested", "Estimated Gain", "Ending Balance"]}
            rows={data.annualSchedule.map((r) => [
              `Year ${r.year}`,
              formatCurrencyAmount(r.contributions, currency),
              formatCurrencyAmount(r.grossInterest, currency),
              formatCurrencyAmount(r.endingBalance, currency),
            ])}
          />
        </div>
      ) : null}
    </div>
  );
}
