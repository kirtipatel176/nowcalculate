"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { calculateEmiAdvanced } from "@/calculators/finance/emi/engine";
import type {
  EmiCalculationMode,
  EmiInterestRateType,
  EmiRateChange,
  FeeTreatment,
  FeeType,
  PrepaymentStrategy,
} from "@/calculators/finance/emi/types";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  LoanBalanceChart,
  PrincipalInterestDonutChart,
  YearlyBreakdownBarChart,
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
import { InfoTooltip } from "@/components/shared/info-tooltip";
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

interface RateChangeDraft {
  id: string;
  monthStr: string;
  rateStr: string;
}

const DEFAULT_START_DATE = "2026-12-15";

export function EmiAdvancedWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [calculationMode, setCalculationMode] = useState<EmiCalculationMode>("reducing-balance");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [loanAmountStr, setLoanAmountStr] = useState("1000000");
  const [rateStr, setRateStr] = useState("10");
  const [yearsStr, setYearsStr] = useState("5");
  const [monthsStr, setMonthsStr] = useState("0");

  // Advanced options (collapsed by default)
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [startDate, setStartDate] = useState(DEFAULT_START_DATE);
  const [downPaymentStr, setDownPaymentStr] = useState("0");
  const [feeType, setFeeType] = useState<FeeType>("fixed");
  const [feeValueStr, setFeeValueStr] = useState("0");
  const [feeTreatment, setFeeTreatment] = useState<FeeTreatment>("upfront");
  const [interestRateType, setInterestRateType] = useState<EmiInterestRateType>("fixed");
  const [rateChangeDrafts, setRateChangeDrafts] = useState<RateChangeDraft[]>([
    { id: "rc-1", monthStr: "13", rateStr: "11" },
  ]);
  const [extraMonthlyStr, setExtraMonthlyStr] = useState("0");
  const [oneTimeAmountStr, setOneTimeAmountStr] = useState("0");
  const [oneTimeMonthStr, setOneTimeMonthStr] = useState("12");
  const [recurringAnnualStr, setRecurringAnnualStr] = useState("0");
  const [prepaymentStrategy, setPrepaymentStrategy] = useState<PrepaymentStrategy>("reduce-tenure");

  const [scheduleTab, setScheduleTab] = useState<"yearly" | "monthly">("yearly");

  const currencySpec = getCurrencySpec(currency);

  const vAmount = parseStrictNumericInput(loanAmountStr, {
    label: "Loan amount",
    min: 1,
    max: 1e12,
  });
  const vRate = parseStrictNumericInput(rateStr, {
    label: "Interest rate",
    min: 0,
    max: 100,
  });
  const vYears = parseStrictNumericInput(yearsStr, {
    label: "Years",
    min: 0,
    max: 50,
    allowDecimal: false,
  });
  const vMonths = parseStrictNumericInput(monthsStr, {
    label: "Months",
    min: 0,
    max: 11,
    allowDecimal: false,
  });

  const totalMonths = vYears.valid && vMonths.valid ? vYears.value * 12 + vMonths.value : 0;
  const durationError = !vYears.valid
    ? vYears.error
    : !vMonths.valid
      ? vMonths.error
      : totalMonths < 1
        ? "Enter a loan duration of at least 1 month."
        : totalMonths > 600
          ? "Loan duration cannot exceed 50 years (600 months)."
          : null;

  const vDown = parseStrictNumericInput(downPaymentStr, { label: "Down payment", min: 0 });
  const vFee = parseStrictNumericInput(feeValueStr, { label: "Processing fee", min: 0 });
  const vExtra = parseStrictNumericInput(extraMonthlyStr, {
    label: "Extra monthly payment",
    min: 0,
  });
  const vOneTime = parseStrictNumericInput(oneTimeAmountStr, {
    label: "One-time extra payment",
    min: 0,
  });
  const vOneMonth = parseStrictNumericInput(oneTimeMonthStr, {
    label: "Extra payment month",
    min: 1,
    max: 600,
    allowDecimal: false,
  });
  const vRecurring = parseStrictNumericInput(recurringAnnualStr, {
    label: "Yearly extra payment",
    min: 0,
  });

  const parsedRateChanges: EmiRateChange[] = [];
  let rateChangesValid = true;
  if (calculationMode === "reducing-balance" && interestRateType === "variable") {
    for (const draft of rateChangeDrafts) {
      const m = parseStrictNumericInput(draft.monthStr, {
        label: "Rate change month",
        min: 2,
        max: 600,
        allowDecimal: false,
      });
      const r = parseStrictNumericInput(draft.rateStr, {
        label: "New interest rate",
        min: 0,
        max: 100,
      });
      if (!m.valid || !r.valid) {
        rateChangesValid = false;
      } else {
        parsedRateChanges.push({
          effectiveMonth: m.value,
          annualRatePercent: r.value,
        });
      }
    }
  }

  const allValid =
    vAmount.valid &&
    vRate.valid &&
    durationError === null &&
    vDown.valid &&
    vFee.valid &&
    vExtra.valid &&
    vOneTime.valid &&
    vOneMonth.valid &&
    vRecurring.valid &&
    rateChangesValid;

  const outcome = allValid
    ? calculateEmiAdvanced({
        loanAmount: vAmount.value,
        downPayment: vDown.value,
        annualRatePercent: vRate.value,
        tenureValue: totalMonths,
        tenureUnit: "months",
        currency,
        calculationMode,
        interestRateType: calculationMode === "reducing-balance" ? interestRateType : "fixed",
        rateChanges: calculationMode === "reducing-balance" ? parsedRateChanges : [],
        startDate,
        processingFeeType: feeType,
        processingFeeValue: vFee.value,
        feeTreatment,
        extraMonthlyPayment: calculationMode === "reducing-balance" ? vExtra.value : 0,
        oneTimePrepaymentAmount: calculationMode === "reducing-balance" ? vOneTime.value : 0,
        oneTimePrepaymentMonth: vOneMonth.value,
        recurringAnnualPrepayment: calculationMode === "reducing-balance" ? vRecurring.value : 0,
        prepaymentStrategy,
      })
    : null;

  const data = outcome?.ok ? outcome.data : null;

  const hasActiveAdvanced =
    startDate !== DEFAULT_START_DATE ||
    (vDown.valid && vDown.value > 0) ||
    (vFee.valid && vFee.value > 0) ||
    (calculationMode === "reducing-balance" &&
      ((vExtra.valid && vExtra.value > 0) ||
        (vOneTime.valid && vOneTime.value > 0) ||
        (vRecurring.valid && vRecurring.value > 0) ||
        interestRateType === "variable"));

  const steps: CalculationStepItem[] = data
    ? [
        {
          label: "Loan amount",
          expression: formatCurrencyAmount(data.financedPrincipal, currency),
        },
        {
          label:
            data.calculationMode === "reducing-balance"
              ? "Monthly rate (annual rate ÷ 1200)"
              : "Total flat interest (loan × rate × years)",
          expression:
            data.calculationMode === "reducing-balance"
              ? `${((vRate.valid ? vRate.value : 0) / 12).toFixed(4)}% per month`
              : `${formatCurrencyAmount(data.totalInterest, currency)} over ${(data.tenureMonths / 12).toFixed(2)} years`,
        },
        {
          label: "Monthly EMI",
          expression: formatCurrencyAmount(data.monthlyEmi, currency),
        },
        {
          label: "Total repayment",
          expression: `${formatCurrencyAmount(data.financedPrincipal, currency)} + ${formatCurrencyAmount(data.totalInterest, currency)} = ${formatCurrencyAmount(data.totalScheduledRepayment, currency)}`,
        },
      ]
    : [];

  function handleReset() {
    setCalculationMode("reducing-balance");
    setCurrency("INR");
    setLoanAmountStr("1000000");
    setRateStr("10");
    setYearsStr("5");
    setMonthsStr("0");
    setStartDate(DEFAULT_START_DATE);
    setDownPaymentStr("0");
    setFeeType("fixed");
    setFeeValueStr("0");
    setFeeTreatment("upfront");
    setInterestRateType("fixed");
    setRateChangeDrafts([{ id: "rc-1", monthStr: "13", rateStr: "11" }]);
    setExtraMonthlyStr("0");
    setOneTimeAmountStr("0");
    setOneTimeMonthStr("12");
    setRecurringAnnualStr("0");
    setPrepaymentStrategy("reduce-tenure");
  }

  const maxSliderPrincipal = currency === "JPY" ? 50000000 : 10000000;
  const principalStep = currency === "JPY" ? 100000 : 10000;

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            modeLabel="Interest method"
            left={
              <CalculatorModeSelector
                label="Calculation mode"
                value={calculationMode}
                onChange={setCalculationMode}
                options={[
                  {
                    value: "reducing-balance",
                    label: "Reducing Balance",
                    tooltip: "Interest is calculated on the remaining loan amount.",
                  },
                  {
                    value: "flat-rate",
                    label: "Flat Rate",
                    tooltip: "Interest is calculated on the original loan amount.",
                  },
                ]}
              />
            }
            right={<CurrencySelector id="emi-currency" value={currency} onChange={setCurrency} />}
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel="Monthly EMI"
            primaryTone="primary"
            primaryValue={data ? formatCurrencyAmount(data.monthlyEmi, currency) : "—"}
            metrics={
              data
                ? [
                    {
                      label: "Total interest",
                      value: formatCurrencyAmount(data.totalInterest, currency),
                      tone: "warning",
                    },
                  ]
                : []
            }
          />
        }
        inputs={
          <>
            <CompactSliderRow
              id="emi-loan-amount"
              label="Loan amount"
              icon="loanAmount"
              prefix={currencySpec.symbol}
              formatLocale={currencySpec.locale}
              value={loanAmountStr}
              onChangeValue={setLoanAmountStr}
              min={1000}
              max={maxSliderPrincipal}
              step={principalStep}
              showMinMax
              minLabel={formatCurrencyWhole(1000, currency)}
              maxLabel={formatCurrencyCompact(maxSliderPrincipal, currency)}
              error={vAmount.valid ? null : vAmount.error}
            />

            <CompactSliderRow
              id="emi-rate"
              label="Interest rate"
              icon="interestRate"
              suffix="%"
              value={rateStr}
              onChangeValue={setRateStr}
              min={0}
              max={30}
              step={0.1}
              showMinMax
              minLabel="0%"
              maxLabel="30%"
              error={vRate.valid ? null : vRate.error}
            />

            <CompactDurationRow
              idPrefix="emi"
              label="Duration"
              yearsStr={yearsStr}
              monthsStr={monthsStr}
              onChangeYears={setYearsStr}
              onChangeMonths={setMonthsStr}
              maxYears={30}
              error={durationError}
            />

            <AdvancedOptions
              isOpen={showAdvanced}
              onToggle={() => setShowAdvanced((prev) => !prev)}
              hasActiveOverrides={hasActiveAdvanced}
            >
              {/* Group: Fees & Down Payment */}
              <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                  Fees &amp; down payment
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <NumericInput
                    id="emi-down-payment"
                    label="Down payment"
                    unit={currencySpec.symbol}
                    value={downPaymentStr}
                    onChange={(e) => setDownPaymentStr(e.target.value)}
                    error={vDown.valid ? null : vDown.error}
                  />
                  <NumericInput
                    id="emi-fee-value"
                    label="Processing fee"
                    unit={feeType === "percent" ? "%" : currencySpec.symbol}
                    value={feeValueStr}
                    onChange={(e) => setFeeValueStr(e.target.value)}
                    error={vFee.valid ? null : vFee.error}
                  />
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <UnitSelect
                    id="emi-fee-type"
                    label="Fee type"
                    value={feeType}
                    onChange={(e) => setFeeType(e.target.value as FeeType)}
                    options={[
                      { value: "fixed", label: "Fixed amount" },
                      { value: "percent", label: "Percentage (%)" },
                    ]}
                  />
                  <UnitSelect
                    id="emi-fee-treatment"
                    label="Fee payment"
                    value={feeTreatment}
                    onChange={(e) => setFeeTreatment(e.target.value as FeeTreatment)}
                    options={[
                      { value: "upfront", label: "Pay upfront" },
                      { value: "financed", label: "Add to loan" },
                    ]}
                  />
                </div>
              </div>

              {/* Group: Extra Payments (Reducing Balance only) */}
              {calculationMode === "reducing-balance" ? (
                <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                    Extra payments
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <NumericInput
                      id="emi-extra-monthly"
                      label="Extra monthly payment"
                      unit={currencySpec.symbol}
                      value={extraMonthlyStr}
                      onChange={(e) => setExtraMonthlyStr(e.target.value)}
                      error={vExtra.valid ? null : vExtra.error}
                    />
                    <NumericInput
                      id="emi-recurring-annual"
                      label="Yearly extra payment"
                      unit={currencySpec.symbol}
                      value={recurringAnnualStr}
                      onChange={(e) => setRecurringAnnualStr(e.target.value)}
                      error={vRecurring.valid ? null : vRecurring.error}
                    />
                    <NumericInput
                      id="emi-onetime-amount"
                      label="One-time extra payment"
                      unit={currencySpec.symbol}
                      value={oneTimeAmountStr}
                      onChange={(e) => setOneTimeAmountStr(e.target.value)}
                      error={vOneTime.valid ? null : vOneTime.error}
                    />
                    <NumericInput
                      id="emi-onetime-month"
                      label="Extra payment month"
                      allowDecimal={false}
                      value={oneTimeMonthStr}
                      onChange={(e) => setOneTimeMonthStr(e.target.value)}
                      error={vOneMonth.valid ? null : vOneMonth.error}
                    />
                  </div>
                  <CompactSelectRow
                    id="emi-prepay-strategy"
                    label="Extra payment effect"
                    icon="extraPayment"
                    value={prepaymentStrategy}
                    onChange={(v) => setPrepaymentStrategy(v as PrepaymentStrategy)}
                    options={[
                      { value: "reduce-tenure", label: "Reduce duration" },
                      { value: "reduce-emi", label: "Reduce EMI" },
                    ]}
                  />
                </div>
              ) : null}

              {/* Group: Dates & Interest Settings */}
              <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                  Dates &amp; rate type
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label
                      htmlFor="emi-start-date"
                      className="block text-[13px] font-medium text-[var(--color-text-primary)]"
                    >
                      Loan start date
                    </label>
                    <input
                      id="emi-start-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="min-h-[40px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[14px] text-[var(--color-text-primary)]"
                    />
                  </div>

                  {calculationMode === "reducing-balance" ? (
                    <UnitSelect
                      id="emi-rate-type"
                      label="Interest rate type"
                      value={interestRateType}
                      onChange={(e) => setInterestRateType(e.target.value as EmiInterestRateType)}
                      options={[
                        { value: "fixed", label: "Fixed rate" },
                        { value: "variable", label: "Floating rate" },
                      ]}
                    />
                  ) : null}
                </div>

                {calculationMode === "reducing-balance" && interestRateType === "variable" ? (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                        Rate changes
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRateChangeDrafts((prev) => [
                            ...prev,
                            {
                              id: `rc-${Date.now()}`,
                              monthStr: String(Math.min(totalMonths, 25)),
                              rateStr: "9.5",
                            },
                          ])
                        }
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[12px] font-medium text-[var(--color-primary)]"
                      >
                        <Plus size={14} aria-hidden="true" />
                        Add change
                      </button>
                    </div>
                    {rateChangeDrafts.map((draft, idx) => (
                      <div key={draft.id} className="flex items-end gap-2">
                        <div className="flex-1">
                          <NumericInput
                            id={`emi-rc-month-${idx}`}
                            label="From month"
                            allowDecimal={false}
                            value={draft.monthStr}
                            onChange={(e) =>
                              setRateChangeDrafts((prev) =>
                                prev.map((item) =>
                                  item.id === draft.id
                                    ? { ...item, monthStr: e.target.value }
                                    : item
                                )
                              )
                            }
                          />
                        </div>
                        <div className="flex-1">
                          <NumericInput
                            id={`emi-rc-rate-${idx}`}
                            label="New rate"
                            unit="%"
                            value={draft.rateStr}
                            onChange={(e) =>
                              setRateChangeDrafts((prev) =>
                                prev.map((item) =>
                                  item.id === draft.id ? { ...item, rateStr: e.target.value } : item
                                )
                              )
                            }
                          />
                        </div>
                        {rateChangeDrafts.length > 1 ? (
                          <button
                            type="button"
                            aria-label="Remove rate change"
                            onClick={() =>
                              setRateChangeDrafts((prev) =>
                                prev.filter((item) => item.id !== draft.id)
                              )
                            }
                            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[8px] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-error)]"
                          >
                            <Trash2 size={15} />
                          </button>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </AdvancedOptions>

            {outcome && !outcome.ok ? <ErrorMessage message={outcome.error.message} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel="Monthly EMI"
            primaryTone="primary"
            primaryValue={data ? formatCurrencyAmount(data.monthlyEmi, currency) : "—"}
            primarySubtext={
              data
                ? `${data.calculationMode === "reducing-balance" ? "Reducing balance" : "Flat rate"} · ${data.actualMonths} payments · Payoff ${data.payoffDate}`
                : "Enter valid loan parameters"
            }
            steps={steps}
            criticalNotice={criticalNotice}
            onReset={handleReset}
            secondaryResults={
              data
                ? [
                    {
                      label: "Loan amount",
                      value: formatCurrencyAmount(data.financedPrincipal, currency),
                      tone: "primary",
                    },
                    {
                      label: "Total interest",
                      value: formatCurrencyAmount(data.totalInterest, currency),
                      tone: "warning",
                    },
                    {
                      label: "Total repayment",
                      value: formatCurrencyAmount(data.totalScheduledRepayment, currency),
                    },
                    {
                      label: "Actual yearly rate",
                      value: `${data.actualYearlyBorrowingRatePercent.toFixed(2)}%`,
                    },
                    ...(data.totalFees > 0
                      ? [
                          {
                            label: "Processing fee",
                            value: formatCurrencyAmount(data.totalFees, currency),
                          },
                        ]
                      : []),
                    ...(data.interestSaved > 0
                      ? [
                          {
                            label: "Interest saved",
                            value: formatCurrencyAmount(data.interestSaved, currency),
                            tone: "positive" as const,
                          },
                        ]
                      : []),
                    ...(data.monthsSaved > 0
                      ? [
                          {
                            label: "Months saved",
                            value: `${data.monthsSaved} months`,
                            tone: "positive" as const,
                          },
                        ]
                      : []),
                    ...(data.revisedEmi !== null
                      ? [
                          {
                            label: "Revised monthly EMI",
                            value: formatCurrencyAmount(data.revisedEmi, currency),
                            tone: "indigo" as const,
                          },
                        ]
                      : []),
                  ]
                : undefined
            }
            customVisual={
              data ? (
                <PrincipalInterestDonutChart
                  slices={[
                    { name: "Loan amount", value: data.financedPrincipal, color: "#2563EB" },
                    { name: "Total interest", value: data.totalInterest, color: "#B45309" },
                    ...(data.upfrontFees > 0
                      ? [{ name: "Upfront fees", value: data.upfrontFees, color: "#626575" }]
                      : []),
                  ]}
                  currency={currency}
                />
              ) : null
            }
          />
        }
      />

      {/* Reducing Balance vs Flat Rate Comparison */}
      {data ? (
        <section
          aria-label="Interest method comparison"
          className="space-y-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-4"
        >
          <div className="space-y-1">
            <h2 className="calc-section-heading">Reducing Balance vs. Flat Rate Comparison</h2>
            <p className="text-[13px] text-[var(--color-text-secondary)]">
              Same quoted rate ({vRate.valid ? vRate.value : 0}%), different interest calculation
              method.
            </p>
          </div>

          <div className="overflow-x-auto rounded-[8px] border border-[var(--color-border)]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-page)] text-[var(--color-text-secondary)]">
                  <th className="px-3 py-2 font-medium">Metric</th>
                  <th className="px-3 py-2 font-medium">Reducing Balance</th>
                  <th className="px-3 py-2 font-medium">Flat Rate</th>
                  <th className="px-3 py-2 font-medium">Difference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] tabular-nums">
                <tr>
                  <td className="px-3 py-2 font-medium text-[var(--color-text-primary)]">
                    Monthly EMI
                  </td>
                  <td className="px-3 py-2">
                    {formatCurrencyAmount(data.comparison.reducingMonthlyEmi, currency)}
                  </td>
                  <td className="px-3 py-2">
                    {formatCurrencyAmount(data.comparison.flatMonthlyEmi, currency)}
                  </td>
                  <td className="px-3 py-2 font-medium text-[var(--color-error)]">
                    +{formatCurrencyAmount(data.comparison.monthlyPaymentDifference, currency)}/mo
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-[var(--color-text-primary)]">
                    Total interest
                  </td>
                  <td className="px-3 py-2">
                    {formatCurrencyAmount(data.comparison.reducingTotalInterest, currency)}
                  </td>
                  <td className="px-3 py-2">
                    {formatCurrencyAmount(data.comparison.flatTotalInterest, currency)}
                  </td>
                  <td className="px-3 py-2 font-medium text-[var(--color-error)]">
                    +{formatCurrencyAmount(data.comparison.totalInterestDifference, currency)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-[var(--color-text-primary)]">
                    Total repayment
                  </td>
                  <td className="px-3 py-2">
                    {formatCurrencyAmount(data.comparison.reducingTotalRepayment, currency)}
                  </td>
                  <td className="px-3 py-2">
                    {formatCurrencyAmount(data.comparison.flatTotalRepayment, currency)}
                  </td>
                  <td className="px-3 py-2 font-medium text-[var(--color-error)]">
                    +{formatCurrencyAmount(data.comparison.totalInterestDifference, currency)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-[var(--color-text-primary)]">
                    <span className="inline-flex items-center gap-1">
                      Actual yearly rate
                      <InfoTooltip
                        label="Actual yearly borrowing rate"
                        content="The effective annual rate implied by the monthly payments, showing the true cost of borrowing."
                      />
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    {data.comparison.reducingActualYearlyRatePercent.toFixed(2)}%
                  </td>
                  <td className="px-3 py-2">
                    {data.comparison.flatActualYearlyRatePercent.toFixed(2)}%
                  </td>
                  <td className="px-3 py-2 text-[var(--color-text-secondary)]">
                    +
                    {(
                      data.comparison.flatActualYearlyRatePercent -
                      data.comparison.reducingActualYearlyRatePercent
                    ).toFixed(2)}
                    %
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Balance & Yearly Charts + Repayment Schedules */}
      {data ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <LoanBalanceChart
              data={data.yearlySchedule.map((row) => ({
                label: `Yr ${row.year}`,
                balance: row.closingBalance,
              }))}
              currency={currency}
            />
            <YearlyBreakdownBarChart
              data={data.yearlySchedule.map((row) => ({
                label: `Yr ${row.year}`,
                principal: row.principalPortion + row.additionalPayment,
                interest: row.interestPortion,
              }))}
              currency={currency}
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Loan repayment schedule view"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scheduleTab === "yearly"}
              onClick={() => setScheduleTab("yearly")}
              className={`min-h-[40px] rounded-[8px] border px-3 text-[13px] font-medium ${
                scheduleTab === "yearly"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)]"
              }`}
            >
              Yearly Summary ({data.yearlySchedule.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scheduleTab === "monthly"}
              onClick={() => setScheduleTab("monthly")}
              className={`min-h-[40px] rounded-[8px] border px-3 text-[13px] font-medium ${
                scheduleTab === "monthly"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)]"
              }`}
            >
              Monthly Schedule ({data.monthlySchedule.length})
            </button>
          </div>

          {scheduleTab === "yearly" ? (
            <ScheduleTable
              title="Yearly Loan Repayment Schedule"
              csvFilename="emi-yearly-schedule.csv"
              columns={[
                "Year",
                "Opening balance",
                "EMI total",
                "Principal repaid",
                "Interest paid",
                "Extra payment",
                "Closing balance",
              ]}
              rows={data.yearlySchedule.map((r) => [
                `Year ${r.year}`,
                formatCurrencyAmount(r.openingBalance, currency),
                formatCurrencyAmount(r.scheduledPayment, currency),
                formatCurrencyAmount(r.principalPortion, currency),
                formatCurrencyAmount(r.interestPortion, currency),
                formatCurrencyAmount(r.additionalPayment, currency),
                formatCurrencyAmount(r.closingBalance, currency),
              ])}
            />
          ) : (
            <ScheduleTable
              title="Monthly Loan Repayment Schedule"
              csvFilename="emi-monthly-schedule.csv"
              columns={[
                "Payment date",
                "Opening balance",
                "Monthly EMI",
                "Principal repaid",
                "Interest paid",
                "Extra payment",
                "Closing balance",
              ]}
              rows={data.monthlySchedule.map((r) => [
                r.paymentDate,
                formatCurrencyAmount(r.openingBalance, currency),
                formatCurrencyAmount(r.scheduledPayment, currency),
                formatCurrencyAmount(r.principalPortion, currency),
                formatCurrencyAmount(r.interestPortion, currency),
                formatCurrencyAmount(r.additionalPayment, currency),
                formatCurrencyAmount(r.closingBalance, currency),
              ])}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
