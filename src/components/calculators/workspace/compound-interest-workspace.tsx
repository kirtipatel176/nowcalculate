"use client";

import { useState } from "react";
import { calculateCompoundInterestAdvanced } from "@/calculators/investment/compound-interest/engine";
import type {
  CompoundingFrequency,
  ContributionFrequency,
  ContributionIncreaseType,
  ContributionTiming,
} from "@/calculators/investment/compound-interest/types";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CompoundContributionsChart,
  CompoundGrowthChart,
} from "@/components/calculators/charts/lazy-financial-charts";
import { AdvancedOptions } from "@/components/calculators/compact/advanced-options";
import {
  CalculatorModeSelector,
  CalculatorToolbar,
  CurrencySelector,
} from "@/components/calculators/compact/calculator-toolbar";
import { CompactDurationRow } from "@/components/calculators/compact/compact-duration-row";
import { CompactSelectRow } from "@/components/calculators/compact/compact-select-row";
import { CompactSliderRow } from "@/components/calculators/compact/compact-slider-row";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { ScheduleTable } from "@/components/calculators/results/schedule-table";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import {
  formatCurrencyAmount,
  formatCurrencyCompact,
  formatCurrencyWhole,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";
import { parseStrictNumericInput } from "@/lib/calculation/validation";
import type { CalculationStepItem } from "@/types/calculator";

type InvestmentMode = "once" | "regular" | "both";

const CONTRIBUTION_FREQ_LABELS: Record<ContributionFrequency, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  semiannual: "Half-yearly",
  annual: "Yearly",
};

export function CompoundInterestAdvancedWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [investmentMode, setInvestmentMode] = useState<InvestmentMode>("both");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [initialStr, setInitialStr] = useState("100000");
  const [contribStr, setContribStr] = useState("5000");
  const [contribFreq, setContribFreq] = useState<ContributionFrequency>("monthly");
  const [rateStr, setRateStr] = useState("10");
  const [yearsStr, setYearsStr] = useState("10");
  const [monthsStr, setMonthsStr] = useState("0");
  const [compoundingFrequency, setCompoundingFrequency] = useState<CompoundingFrequency>("monthly");

  // Advanced inputs (collapsed by default)
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [increaseType, setIncreaseType] = useState<ContributionIncreaseType>("percent");
  const [annualIncreaseStr, setAnnualIncreaseStr] = useState("0");
  const [contribTiming, setContribTiming] = useState<ContributionTiming>("end");
  const [oneTimeStr, setOneTimeStr] = useState("0");
  const [oneTimeYearStr, setOneTimeYearStr] = useState("1");
  const [withdrawalStr, setWithdrawalStr] = useState("0");
  const [feeStr, setFeeStr] = useState("0");
  const [inflationStr, setInflationStr] = useState("0");
  const [targetStr, setTargetStr] = useState("");

  const [scheduleTab, setScheduleTab] = useState<"yearly" | "monthly">("yearly");

  const currencySpec = getCurrencySpec(currency);

  const vInit =
    investmentMode === "regular"
      ? { valid: true as const, value: 0 }
      : parseStrictNumericInput(initialStr, {
        label: "Starting investment",
        min: 0,
        max: 1e12,
      });

  const vContrib =
    investmentMode === "once"
      ? { valid: true as const, value: 0 }
      : parseStrictNumericInput(contribStr, {
        label: "Regular investment",
        min: 0,
        max: 1e12,
      });

  const vRate = parseStrictNumericInput(rateStr, {
    label: "Annual return",
    min: -99,
    max: 200,
    allowNegative: true,
  });

  const vYears = parseStrictNumericInput(yearsStr, {
    label: "Years",
    min: 0,
    max: 100,
    allowDecimal: false,
  });
  const vMonths = parseStrictNumericInput(monthsStr, {
    label: "Months",
    min: 0,
    max: 11,
    allowDecimal: false,
  });

  const totalMonths = vYears.valid && vMonths.valid ? vYears.value * 12 + vMonths.value : 0;
  const durationYears = totalMonths / 12;

  const durationError = !vYears.valid
    ? vYears.error
    : !vMonths.valid
      ? vMonths.error
      : totalMonths < 1
        ? "Enter an investment duration of at least 1 month."
        : durationYears > 100
          ? "Investment duration cannot exceed 100 years."
          : null;

  const vIncrease = parseStrictNumericInput(annualIncreaseStr, {
    label: "Yearly investment increase",
    min: 0,
    max: increaseType === "percent" ? 100 : 1e10,
  });
  const vOneTime = parseStrictNumericInput(oneTimeStr, {
    label: "One-time additional investment",
    min: 0,
  });
  const vOneYear = parseStrictNumericInput(oneTimeYearStr, {
    label: "Additional investment year",
    min: 1,
    max: 100,
    allowDecimal: false,
  });
  const vFee = parseStrictNumericInput(feeStr, {
    label: "Annual investment fees",
    min: 0,
    max: 20,
  });
  const vInflation = parseStrictNumericInput(inflationStr, {
    label: "Inflation",
    min: -10,
    max: 50,
    allowNegative: true,
  });
  const vWithdraw = parseStrictNumericInput(withdrawalStr, {
    label: "Withdrawals",
    min: 0,
  });
  const vTarget =
    targetStr.trim() === ""
      ? null
      : parseStrictNumericInput(targetStr, { label: "Savings goal", min: 1 });

  const allValid =
    vInit.valid &&
    vRate.valid &&
    durationError === null &&
    vContrib.valid &&
    vIncrease.valid &&
    vOneTime.valid &&
    vOneYear.valid &&
    vFee.valid &&
    vInflation.valid &&
    vWithdraw.valid &&
    (vTarget === null || vTarget.valid);

  const outcome = allValid
    ? calculateCompoundInterestAdvanced({
      initialInvestment: vInit.value,
      annualRatePercent: vRate.value,
      durationYears,
      compoundingFrequency,
      currency,
      contributionAmount: vContrib.value,
      contributionFrequency: contribFreq,
      contributionTiming: contribTiming,
      annualContributionIncreaseType: increaseType,
      annualContributionIncreasePercent: increaseType === "percent" ? vIncrease.value : 0,
      annualContributionIncreaseAmount: increaseType === "fixed" ? vIncrease.value : 0,
      oneTimeAdditionAmount: vOneTime.value,
      oneTimeAdditionYear: vOneYear.value,
      annualManagementFeePercent: vFee.value,
      inflationRatePercent: vInflation.value,
      annualWithdrawalAmount: vWithdraw.value,
      targetAmount: vTarget && vTarget.valid ? vTarget.value : undefined,
    })
    : null;

  const data = outcome?.ok ? outcome.data : null;

  const hasActiveAdvanced =
    contribTiming !== "end" ||
    (vIncrease.valid && vIncrease.value > 0) ||
    (vOneTime.valid && vOneTime.value > 0) ||
    (vFee.valid && vFee.value > 0) ||
    (vInflation.valid && vInflation.value !== 0) ||
    (vWithdraw.valid && vWithdraw.value > 0) ||
    targetStr.trim() !== "";

  const steps: CalculationStepItem[] = data
    ? [
      {
        label: "Total money invested",
        expression: `${formatCurrencyAmount(data.initialInvestment, currency)} + ${formatCurrencyAmount(data.totalAdditionalContributions, currency)} = ${formatCurrencyAmount(data.totalContributions, currency)}`,
      },
      {
        label: "Effective annual return (EAR)",
        expression: `${data.effectiveAnnualReturnPercent.toFixed(2)}% (${data.compoundingFrequency})`,
      },
      {
        label: data.grossGrowth >= 0 ? "Estimated interest earned" : "Estimated investment loss",
        expression: formatCurrencyAmount(data.grossGrowth, currency),
      },
      {
        label: "Final investment value",
        expression: formatCurrencyAmount(data.finalValue, currency),
      },
    ]
    : [];

  function handleReset() {
    setInvestmentMode("both");
    setCurrency("INR");
    setInitialStr("100000");
    setContribStr("5000");
    setContribFreq("monthly");
    setRateStr("10");
    setYearsStr("10");
    setMonthsStr("0");
    setCompoundingFrequency("monthly");
    setIncreaseType("percent");
    setAnnualIncreaseStr("0");
    setContribTiming("end");
    setOneTimeStr("0");
    setOneTimeYearStr("1");
    setWithdrawalStr("0");
    setFeeStr("0");
    setInflationStr("0");
    setTargetStr("");
  }

  const maxInitSlider = currency === "JPY" ? 10000000 : 2500000;
  const initStep = currency === "JPY" ? 50000 : 5000;
  const maxContribSlider = currency === "JPY" ? 500000 : 100000;
  const contribStep = currency === "JPY" ? 5000 : 500;

  const hasFees = (data?.totalFees ?? 0) > 0;
  const hasWithdrawals = (data?.totalWithdrawals ?? 0) > 0;
  const hasInflation = vInflation.valid && vInflation.value !== 0;

  const scheduleColumns = [
    scheduleTab === "yearly" ? "Year" : "Month",
    "Starting balance",
    "Money added",
    "Interest earned",
    ...(hasFees ? ["Fees deducted"] : []),
    ...(hasWithdrawals ? ["Money withdrawn"] : []),
    "Ending balance",
  ];

  const effectiveNotice = criticalNotice ?? "Investment returns are estimated, not guaranteed.";

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            modeLabel="Investment type"
            left={
              <CalculatorModeSelector
                label="Investment mode"
                value={investmentMode}
                onChange={setInvestmentMode}
                columnsOnMobile={3}
                options={[
                  { value: "once", label: "One-time" },
                  { value: "regular", label: "Regular" },
                  { value: "both", label: "Both" },
                ]}
              />
            }
            right={<CurrencySelector id="ci-currency" value={currency} onChange={setCurrency} />}
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel="Final investment value"
            primaryTone={data ? (data.grossGrowth >= 0 ? "positive" : "negative") : "default"}
            primaryValue={data ? formatCurrencyAmount(data.finalValue, currency) : "—"}
            metrics={
              data
                ? [
                  {
                    label: "Invested",
                    value: formatCurrencyCompact(data.totalContributions, currency),
                    tone: "primary",
                  },
                  {
                    label: data.grossGrowth >= 0 ? "Interest" : "Loss",
                    value: formatCurrencyCompact(data.grossGrowth, currency),
                    tone: data.grossGrowth >= 0 ? "positive" : "negative",
                  },
                ]
                : []
            }
          />
        }
        inputs={
          <>
            {investmentMode !== "regular" ? (
              <CompactSliderRow
                id="ci-initial"
                label="Starting investment"
                icon="startingInvestment"
                prefix={currencySpec.symbol}
                formatLocale={currencySpec.locale}
                value={initialStr}
                onChangeValue={setInitialStr}
                min={0}
                max={maxInitSlider}
                step={initStep}
                showMinMax
                minLabel={formatCurrencyWhole(0, currency)}
                maxLabel={formatCurrencyCompact(maxInitSlider, currency)}
                error={vInit.valid ? null : vInit.error}
              />
            ) : null}

            {investmentMode !== "once" ? (
              <CompactSliderRow
                id="ci-contrib"
                label={`${CONTRIBUTION_FREQ_LABELS[contribFreq]} investment`}
                icon="regularInvestment"
                prefix={currencySpec.symbol}
                formatLocale={currencySpec.locale}
                value={contribStr}
                onChangeValue={setContribStr}
                min={0}
                max={maxContribSlider}
                step={contribStep}
                showMinMax
                minLabel={formatCurrencyWhole(0, currency)}
                maxLabel={formatCurrencyCompact(maxContribSlider, currency)}
                labelAddon={
                  <select
                    id="ci-contrib-freq"
                    aria-label="Regular investment frequency"
                    value={contribFreq}
                    onChange={(e) => setContribFreq(e.target.value as ContributionFrequency)}
                    className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg-page)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--color-text-secondary)] focus:border-[var(--color-primary)] focus:outline-none"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="semiannual">Half-yearly</option>
                    <option value="annual">Yearly</option>
                  </select>
                }
                error={vContrib.valid ? null : vContrib.error}
              />
            ) : null}

            <CompactSliderRow
              id="ci-rate"
              label="Annual return"
              icon="annualReturn"
              suffix="%"
              value={rateStr}
              onChangeValue={setRateStr}
              min={-20}
              max={30}
              step={0.5}
              showMinMax
              minLabel="-20%"
              maxLabel="30%"
              error={vRate.valid ? null : vRate.error}
            />

            <CompactDurationRow
              idPrefix="ci"
              label="Duration"
              yearsStr={yearsStr}
              monthsStr={monthsStr}
              onChangeYears={setYearsStr}
              onChangeMonths={setMonthsStr}
              maxYears={50}
              error={durationError}
            />

            <CompactSelectRow
              id="ci-compounding"
              label="Interest added"
              icon="interestAdded"
              value={compoundingFrequency}
              onChange={(v) => setCompoundingFrequency(v as CompoundingFrequency)}
              tooltip="How often earned interest is added to your balance."
              options={[
                { value: "daily", label: "Daily" },
                { value: "monthly", label: "Monthly" },
                { value: "quarterly", label: "Quarterly" },
                { value: "semiannual", label: "Half-yearly" },
                { value: "annual", label: "Yearly" },
                { value: "continuous", label: "Continuous" },
              ]}
            />

            <AdvancedOptions
              isOpen={showAdvanced}
              onToggle={() => setShowAdvanced((prev) => !prev)}
              hasActiveOverrides={hasActiveAdvanced}
            >
              {/* Group: Investment settings */}
              <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                  Investment settings
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <UnitSelect
                    id="ci-timing"
                    label="When money is added"
                    value={contribTiming}
                    onChange={(e) => setContribTiming(e.target.value as ContributionTiming)}
                    options={[
                      { value: "end", label: "End of period" },
                      { value: "beginning", label: "Start of period" },
                    ]}
                  />
                  <UnitSelect
                    id="ci-inc-type"
                    label="Yearly increase type"
                    value={increaseType}
                    onChange={(e) => setIncreaseType(e.target.value as ContributionIncreaseType)}
                    options={[
                      { value: "percent", label: "Percentage (%)" },
                      { value: "fixed", label: "Fixed amount" },
                    ]}
                  />
                  <NumericInput
                    id="ci-annual-increase"
                    label="Yearly investment increase"
                    unit={increaseType === "percent" ? "%" : currencySpec.symbol}
                    value={annualIncreaseStr}
                    onChange={(e) => setAnnualIncreaseStr(e.target.value)}
                    error={vIncrease.valid ? null : vIncrease.error}
                  />
                  <NumericInput
                    id="ci-onetime"
                    label="One-time addition"
                    unit={currencySpec.symbol}
                    value={oneTimeStr}
                    onChange={(e) => setOneTimeStr(e.target.value)}
                    error={vOneTime.valid ? null : vOneTime.error}
                  />
                  <NumericInput
                    id="ci-onetime-year"
                    label="Addition year"
                    allowDecimal={false}
                    value={oneTimeYearStr}
                    onChange={(e) => setOneTimeYearStr(e.target.value)}
                    error={vOneYear.valid ? null : vOneYear.error}
                  />
                </div>
              </div>

              {/* Group: Fees, Withdrawals & Goals */}
              <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                  Fees, inflation &amp; goal
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <NumericInput
                    id="ci-fees"
                    label="Annual investment fees"
                    unit="%"
                    value={feeStr}
                    onChange={(e) => setFeeStr(e.target.value)}
                    error={vFee.valid ? null : vFee.error}
                  />
                  <NumericInput
                    id="ci-withdraw"
                    label="Annual withdrawals"
                    unit={currencySpec.symbol}
                    value={withdrawalStr}
                    onChange={(e) => setWithdrawalStr(e.target.value)}
                    error={vWithdraw.valid ? null : vWithdraw.error}
                  />
                  <NumericInput
                    id="ci-inflation"
                    label="Inflation"
                    unit="%"
                    value={inflationStr}
                    onChange={(e) => setInflationStr(e.target.value)}
                    error={vInflation.valid ? null : vInflation.error}
                  />
                  <NumericInput
                    id="ci-target"
                    label="Savings goal"
                    unit={currencySpec.symbol}
                    value={targetStr}
                    onChange={(e) => setTargetStr(e.target.value)}
                    placeholder="Optional"
                    error={vTarget && !vTarget.valid ? vTarget.error : null}
                  />
                </div>
              </div>
            </AdvancedOptions>

            {data?.withdrawalExceededBalance ? (
              <ErrorMessage message="Withdrawal exceeded available balance in at least one year and was capped at the available balance." />
            ) : null}
            {outcome && !outcome.ok ? <ErrorMessage message={outcome.error.message} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel="Final investment value"
            primaryTone={data ? (data.grossGrowth >= 0 ? "positive" : "negative") : "default"}
            primaryValue={data ? formatCurrencyAmount(data.finalValue, currency) : "—"}
            primarySubtext={
              data
                ? `Effective annual rate: ${data.effectiveAnnualReturnPercent.toFixed(2)}%`
                : "Enter valid investment inputs"
            }
            steps={steps}
            criticalNotice={effectiveNotice}
            onReset={handleReset}
            secondaryResults={
              data
                ? [
                  ...(data.initialInvestment > 0 || investmentMode !== "regular"
                    ? [
                      {
                        label: "Starting investment",
                        value: formatCurrencyAmount(data.initialInvestment, currency),
                      },
                    ]
                    : []),
                  ...(data.totalAdditionalContributions > 0
                    ? [
                      {
                        label: "Regular & extra additions",
                        value: formatCurrencyAmount(
                          data.totalAdditionalContributions,
                          currency
                        ),
                      },
                    ]
                    : []),
                  {
                    label: "Total money invested",
                    value: formatCurrencyAmount(data.totalContributions, currency),
                    tone: "primary",
                  },
                  {
                    label:
                      data.grossGrowth >= 0
                        ? "Estimated interest earned"
                        : "Estimated investment loss",
                    value: formatCurrencyAmount(data.grossGrowth, currency),
                    tone: data.grossGrowth >= 0 ? ("positive" as const) : ("negative" as const),
                  },
                  ...(hasFees
                    ? [
                      {
                        label: "Investment fees",
                        value: `-${formatCurrencyAmount(data.totalFees, currency)}`,
                        tone: "negative" as const,
                      },
                      {
                        label: "Growth after fees",
                        value: formatCurrencyAmount(data.netGrowth, currency),
                        tone:
                          data.netGrowth >= 0 ? ("positive" as const) : ("negative" as const),
                      },
                    ]
                    : []),
                  ...(hasWithdrawals
                    ? [
                      {
                        label: "Money withdrawn",
                        value: formatCurrencyAmount(data.totalWithdrawals, currency),
                      },
                    ]
                    : []),
                  ...(hasInflation
                    ? [
                      {
                        label: "Value in today's money",
                        value: formatCurrencyAmount(data.inflationAdjustedValue, currency),
                      },
                    ]
                    : []),
                  ...(vTarget && vTarget.valid
                    ? [
                      {
                        label: "Savings goal reached",
                        value:
                          data.targetAchievementYears !== null
                            ? `${data.targetAchievementYears} years`
                            : `Not within ${durationYears.toFixed(1)} yrs`,
                      },
                    ]
                    : []),
                ]
                : undefined
            }
            customVisual={
              data ? (
                <CompoundGrowthChart
                  data={data.yearlySchedule.map((row) => ({
                    yearLabel: `Yr ${row.year}`,
                    nominal: row.endingBalance,
                    contributions: row.cumulativeContributions,
                    real: row.inflationAdjustedBalance,
                  }))}
                  currency={currency}
                  showInflation={hasInflation}
                />
              ) : null
            }
          />
        }
      />

      {data ? (
        <div className="space-y-4">
          <CompoundContributionsChart
            data={data.yearlySchedule.map((row) => ({
              yearLabel: `Yr ${row.year}`,
              contributions: row.cumulativeContributions,
              growth: Math.max(0, row.cumulativeNetGrowth),
            }))}
            currency={currency}
          />

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Investment growth schedule view"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scheduleTab === "yearly"}
              onClick={() => setScheduleTab("yearly")}
              className={`min-h-[40px] rounded-[8px] border px-3 text-[13px] font-medium ${scheduleTab === "yearly"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)]"
                }`}
            >
              Yearly Breakdown ({data.yearlySchedule.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scheduleTab === "monthly"}
              onClick={() => setScheduleTab("monthly")}
              className={`min-h-[40px] rounded-[8px] border px-3 text-[13px] font-medium ${scheduleTab === "monthly"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)]"
                }`}
            >
              Monthly Breakdown ({data.monthlySchedule.length})
            </button>
          </div>

          {scheduleTab === "yearly" ? (
            <ScheduleTable
              title="Yearly Investment Growth Schedule"
              csvFilename="compound-interest-yearly-schedule.csv"
              columns={scheduleColumns}
              rows={data.yearlySchedule.map((r) => [
                `Year ${r.year}`,
                formatCurrencyAmount(r.startingBalance, currency),
                formatCurrencyAmount(r.contributions, currency),
                formatCurrencyAmount(r.grossInterest, currency),
                ...(hasFees ? [formatCurrencyAmount(r.fees, currency)] : []),
                ...(hasWithdrawals ? [formatCurrencyAmount(r.withdrawals, currency)] : []),
                formatCurrencyAmount(r.endingBalance, currency),
              ])}
            />
          ) : (
            <ScheduleTable
              title="Monthly Investment Growth Schedule"
              csvFilename="compound-interest-monthly-schedule.csv"
              columns={scheduleColumns}
              rows={data.monthlySchedule.map((r) => [
                `Month ${r.month}`,
                formatCurrencyAmount(r.startingBalance, currency),
                formatCurrencyAmount(r.contributions, currency),
                formatCurrencyAmount(r.grossInterest, currency),
                ...(hasFees ? [formatCurrencyAmount(r.fees, currency)] : []),
                ...(hasWithdrawals ? [formatCurrencyAmount(r.withdrawals, currency)] : []),
                formatCurrencyAmount(r.endingBalance, currency),
              ])}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
