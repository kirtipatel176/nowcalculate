"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { calculateLoanAdvanced } from "@/calculators/finance/loan/engine";
import type {
  InterestOnlyAfterward,
  LoanInterestRateType,
  LoanRateChange,
  LoanRepaymentMode,
  LoanSolveTarget,
  SinglePaymentInterestMethod,
} from "@/calculators/finance/loan/types";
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
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import {
  formatCurrencyAmount,
  formatCurrencyCompact,
  formatCurrencyWhole,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";
import type { PaymentFrequency } from "@/lib/calculation/date-utils";
import type { RateConvention } from "@/lib/calculation/interest-rate";
import { parseStrictNumericInput } from "@/lib/calculation/validation";
import type { CalculationStepItem } from "@/types/calculator";

const FREQUENCY_LABELS: Record<PaymentFrequency, string> = {
  weekly: "Weekly",
  biweekly: "Bi-weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  semiannual: "Half-yearly",
  annual: "Yearly",
};

const REPAYMENT_STRUCTURE_DESCRIPTIONS: Record<LoanRepaymentMode, string> = {
  amortizing: "Each regular payment covers interest and reduces the loan balance.",
  "interest-only":
    "Initial payments cover interest only before principal repayment or a final lump sum.",
  balloon: "Smaller regular payments with a large remaining balance due as a final lump sum.",
  "single-payment":
    "Both the borrowed amount and accrued interest are repaid in a single payment at the end.",
  "flat-rate": "Interest is charged on the original loan amount throughout the full duration.",
};

interface RateChangeDraft {
  id: string;
  periodStr: string;
  rateStr: string;
}

const DEFAULT_START_DATE = "2026-12-15";
const DEFAULT_FIRST_PAYMENT_DATE = "2027-01-15";

export function LoanAdvancedWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [solveFor, setSolveFor] = useState<LoanSolveTarget>("payment");
  const [mode, setMode] = useState<LoanRepaymentMode>("amortizing");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [principalStr, setPrincipalStr] = useState("500000");
  const [rateStr, setRateStr] = useState("12");
  const [yearsStr, setYearsStr] = useState("3");
  const [monthsStr, setMonthsStr] = useState("0");
  const [paymentFrequency, setPaymentFrequency] = useState<PaymentFrequency>("monthly");
  const [targetPaymentStr, setTargetPaymentStr] = useState("16607");

  // Repayment-type specific options
  const [ioPeriodsStr, setIoPeriodsStr] = useState("6");
  const [ioAfterward, setIoAfterward] = useState<InterestOnlyAfterward>("amortizing");
  const [balloonStr, setBalloonStr] = useState("100000");
  const [singleInterestMethod, setSingleInterestMethod] =
    useState<SinglePaymentInterestMethod>("compound");

  // Advanced options (collapsed by default)
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [startDate, setStartDate] = useState(DEFAULT_START_DATE);
  const [firstPaymentDate, setFirstPaymentDate] = useState(DEFAULT_FIRST_PAYMENT_DATE);
  const [procFeeType, setProcFeeType] = useState<"fixed" | "percent">("fixed");
  const [procFeeStr, setProcFeeStr] = useState("0");
  const [feeTreatment, setFeeTreatment] = useState<"upfront" | "financed">("upfront");
  const [extraPaymentStr, setExtraPaymentStr] = useState("0");
  const [oneTimeExtraStr, setOneTimeExtraStr] = useState("0");
  const [oneTimePeriodStr, setOneTimePeriodStr] = useState("6");
  const [compoundingPerYear, setCompoundingPerYear] = useState<"1" | "2" | "4" | "12" | "365">(
    "12"
  );
  const [interestRateType, setInterestRateType] = useState<LoanInterestRateType>("fixed");
  const [rateChangeDrafts, setRateChangeDrafts] = useState<RateChangeDraft[]>([
    { id: "lrc-1", periodStr: "13", rateStr: "11" },
  ]);
  const [rateConvention, setRateConvention] = useState<RateConvention>("nominal");

  const [scheduleTab, setScheduleTab] = useState<"periods" | "yearly">("periods");

  const currencySpec = getCurrencySpec(currency);

  const effectiveMode: LoanRepaymentMode = solveFor === "payment" ? mode : "amortizing";

  const vPrincipal =
    solveFor === "principal"
      ? { valid: true as const, value: 500000 }
      : parseStrictNumericInput(principalStr, {
        label: "Loan amount",
        min: 1,
        max: 1e12,
      });
  const vRate =
    solveFor === "interest-rate"
      ? { valid: true as const, value: 12 }
      : parseStrictNumericInput(rateStr, {
        label: "Annual interest rate",
        min: 0,
        max: 100,
      });
  const vYears =
    solveFor === "duration"
      ? { valid: true as const, value: 3 }
      : parseStrictNumericInput(yearsStr, {
        label: "Years",
        min: 0,
        max: 50,
        allowDecimal: false,
      });
  const vMonths =
    solveFor === "duration"
      ? { valid: true as const, value: 0 }
      : parseStrictNumericInput(monthsStr, {
        label: "Months",
        min: 0,
        max: 11,
        allowDecimal: false,
      });

  const durationYears = vYears.valid && vMonths.valid ? vYears.value + vMonths.value / 12 : 0;
  const durationError =
    solveFor === "duration"
      ? null
      : !vYears.valid
        ? vYears.error
        : !vMonths.valid
          ? vMonths.error
          : durationYears <= 0
            ? "Enter a loan duration of at least 1 month."
            : durationYears > 50
              ? "Loan duration cannot exceed 50 years."
              : null;

  const vTargetPayment =
    solveFor === "payment"
      ? { valid: true as const, value: 1 }
      : parseStrictNumericInput(targetPaymentStr, {
        label: "Payment amount",
        min: 1,
        max: 1e12,
      });

  const vBalloon =
    effectiveMode === "balloon"
      ? parseStrictNumericInput(balloonStr, { label: "Large final payment", min: 0 })
      : { valid: true as const, value: 0 };
  const vIo =
    effectiveMode === "interest-only" && ioAfterward === "amortizing"
      ? parseStrictNumericInput(ioPeriodsStr, {
        label: "Interest-only periods",
        min: 1,
        allowDecimal: false,
      })
      : { valid: true as const, value: 0 };
  const vProc = parseStrictNumericInput(procFeeStr, { label: "Processing fee", min: 0 });
  const vExtra = parseStrictNumericInput(extraPaymentStr, {
    label: "Extra regular payment",
    min: 0,
  });
  const vOneTimeExtra = parseStrictNumericInput(oneTimeExtraStr, {
    label: "One-time extra payment",
    min: 0,
  });
  const vOneTimePeriod = parseStrictNumericInput(oneTimePeriodStr, {
    label: "Extra payment period",
    min: 1,
    max: 2600,
    allowDecimal: false,
  });

  const parsedRateChanges: LoanRateChange[] = [];
  let rateChangesValid = true;
  if (effectiveMode === "amortizing" && solveFor === "payment" && interestRateType === "variable") {
    for (const draft of rateChangeDrafts) {
      const p = parseStrictNumericInput(draft.periodStr, {
        label: "Rate change period",
        min: 2,
        max: 2600,
        allowDecimal: false,
      });
      const r = parseStrictNumericInput(draft.rateStr, {
        label: "New interest rate",
        min: 0,
        max: 100,
      });
      if (!p.valid || !r.valid) {
        rateChangesValid = false;
      } else {
        parsedRateChanges.push({
          effectivePeriod: p.value,
          annualRatePercent: r.value,
        });
      }
    }
  }

  const allValid =
    vPrincipal.valid &&
    vRate.valid &&
    durationError === null &&
    vTargetPayment.valid &&
    vBalloon.valid &&
    vIo.valid &&
    vProc.valid &&
    vExtra.valid &&
    vOneTimeExtra.valid &&
    vOneTimePeriod.valid &&
    rateChangesValid;

  const outcome = allValid
    ? calculateLoanAdvanced({
      mode: effectiveMode,
      solveFor,
      principal: vPrincipal.value,
      annualRatePercent: vRate.value,
      rateConvention,
      durationYears,
      paymentFrequency,
      compoundingPerYear: Number(compoundingPerYear) as 1 | 2 | 4 | 12 | 365,
      targetPayment: solveFor !== "payment" ? vTargetPayment.value : undefined,
      interestOnlyPeriods: vIo.value,
      interestOnlyAfterward: ioAfterward,
      balloonAmount: effectiveMode === "balloon" ? vBalloon.value : 0,
      singlePaymentInterestMethod: singleInterestMethod,
      extraPaymentPerPeriod: effectiveMode === "amortizing" ? vExtra.value : 0,
      oneTimeExtraPaymentAmount: effectiveMode === "amortizing" ? vOneTimeExtra.value : 0,
      oneTimeExtraPaymentPeriod: vOneTimePeriod.value,
      processingFee: vProc.value,
      processingFeeType: procFeeType,
      feeTreatment,
      interestRateType:
        effectiveMode === "amortizing" && solveFor === "payment" ? interestRateType : "fixed",
      rateChanges:
        effectiveMode === "amortizing" && solveFor === "payment" ? parsedRateChanges : [],
      startDate,
      firstPaymentDate,
      currency,
    })
    : null;

  const data = outcome?.ok ? outcome.data : null;

  const hasActiveAdvanced =
    effectiveMode !== "amortizing" ||
    startDate !== DEFAULT_START_DATE ||
    firstPaymentDate !== DEFAULT_FIRST_PAYMENT_DATE ||
    (vProc.valid && vProc.value > 0) ||
    (vExtra.valid && vExtra.value > 0) ||
    (vOneTimeExtra.valid && vOneTimeExtra.value > 0) ||
    compoundingPerYear !== "12" ||
    rateConvention !== "nominal" ||
    interestRateType === "variable";

  function formatDurationPeriods(periods: number, periodsPerYear: number): string {
    const totalMonthsApprox = Math.round((periods / periodsPerYear) * 12);
    const yrs = Math.floor(totalMonthsApprox / 12);
    const mos = totalMonthsApprox % 12;
    if (yrs === 0) return `${periods} payments (~${mos} mo)`;
    if (mos === 0) return `${yrs} ${yrs === 1 ? "year" : "years"} (${periods} payments)`;
    return `${yrs} yr ${mos} mo (${periods} payments)`;
  }

  const primaryLabel =
    solveFor === "payment"
      ? `${FREQUENCY_LABELS[paymentFrequency]} payment`
      : solveFor === "principal"
        ? "Maximum loan amount"
        : solveFor === "duration"
          ? "Repayment duration"
          : "Estimated interest rate";

  const primaryValue = data
    ? solveFor === "duration"
      ? formatDurationPeriods(data.solvedValue, data.periodsPerYear)
      : solveFor === "interest-rate"
        ? `${data.solvedValue.toFixed(2)}%`
        : formatCurrencyAmount(data.solvedValue, currency)
    : "—";

  const steps: CalculationStepItem[] = data
    ? [
      {
        label: "Repayment frequency",
        expression: FREQUENCY_LABELS[data.paymentFrequency],
      },
      {
        label: "Nominal vs. effective annual rate",
        expression: `${data.nominalRatePercent.toFixed(2)}% nominal → ${data.effectiveAnnualRatePercent.toFixed(2)}% EAR`,
      },
      {
        label: primaryLabel,
        expression: primaryValue,
      },
      {
        label: "Payoff date",
        expression: data.payoffDate,
      },
    ]
    : [];

  function handleReset() {
    setSolveFor("payment");
    setMode("amortizing");
    setCurrency("INR");
    setPrincipalStr("500000");
    setRateStr("12");
    setYearsStr("3");
    setMonthsStr("0");
    setPaymentFrequency("monthly");
    setTargetPaymentStr("16607");
    setIoPeriodsStr("6");
    setIoAfterward("amortizing");
    setBalloonStr("100000");
    setSingleInterestMethod("compound");
    setStartDate(DEFAULT_START_DATE);
    setFirstPaymentDate(DEFAULT_FIRST_PAYMENT_DATE);
    setProcFeeType("fixed");
    setProcFeeStr("0");
    setFeeTreatment("upfront");
    setExtraPaymentStr("0");
    setOneTimeExtraStr("0");
    setOneTimePeriodStr("6");
    setCompoundingPerYear("12");
    setInterestRateType("fixed");
    setRateChangeDrafts([{ id: "lrc-1", periodStr: "13", rateStr: "11" }]);
    setRateConvention("nominal");
  }

  const maxPrincipalSlider = currency === "JPY" ? 50000000 : 10000000;
  const principalStep = currency === "JPY" ? 100000 : 10000;
  const maxPaymentSlider = currency === "JPY" ? 1000000 : 250000;
  const paymentStep = currency === "JPY" ? 5000 : 500;

  const effectiveNotice =
    criticalNotice ??
    "Mathematical estimate only. Actual lender approval, APR, and terms may vary.";

  const availableGoalOptions =
    mode === "amortizing"
      ? ([
        { value: "payment", label: "Payment" },
        { value: "principal", label: "Loan amount" },
        { value: "duration", label: "Duration" },
        { value: "interest-rate", label: "Interest rate" },
      ] as const)
      : ([{ value: "payment", label: "Payment" }] as const);

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            modeLabel="Calculate"
            left={
              <CalculatorModeSelector
                label="Calculation goal"
                value={solveFor}
                onChange={(nextGoal) => {
                  setSolveFor(nextGoal);
                  if (nextGoal !== "payment") {
                    setMode("amortizing");
                  }
                }}
                options={availableGoalOptions}
              />
            }
            right={<CurrencySelector id="loan-currency" value={currency} onChange={setCurrency} />}
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel={primaryLabel}
            primaryTone="indigo"
            primaryValue={primaryValue}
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
            {solveFor !== "principal" ? (
              <CompactSliderRow
                id="loan-principal"
                label="Loan amount"
                icon="loanAmount"
                prefix={currencySpec.symbol}
                formatLocale={currencySpec.locale}
                value={principalStr}
                onChangeValue={setPrincipalStr}
                min={1000}
                max={maxPrincipalSlider}
                step={principalStep}
                showMinMax
                minLabel={formatCurrencyWhole(1000, currency)}
                maxLabel={formatCurrencyCompact(maxPrincipalSlider, currency)}
                error={vPrincipal.valid ? null : vPrincipal.error}
              />
            ) : null}

            {solveFor !== "payment" ? (
              <CompactSliderRow
                id="loan-target-payment"
                label="Payment amount"
                icon="extraPayment"
                prefix={currencySpec.symbol}
                formatLocale={currencySpec.locale}
                value={targetPaymentStr}
                onChangeValue={setTargetPaymentStr}
                min={100}
                max={maxPaymentSlider}
                step={paymentStep}
                showMinMax
                minLabel={formatCurrencyWhole(100, currency)}
                maxLabel={formatCurrencyCompact(maxPaymentSlider, currency)}
                error={vTargetPayment.valid ? null : vTargetPayment.error}
              />
            ) : null}

            {solveFor !== "interest-rate" ? (
              <CompactSliderRow
                id="loan-rate"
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
            ) : null}

            {solveFor !== "duration" ? (
              <CompactDurationRow
                idPrefix="loan"
                label="Duration"
                yearsStr={yearsStr}
                monthsStr={monthsStr}
                onChangeYears={setYearsStr}
                onChangeMonths={setMonthsStr}
                maxYears={30}
                error={durationError}
              />
            ) : null}

            <CompactSelectRow
              id="loan-frequency"
              label="Repayment frequency"
              icon="repaymentFrequency"
              value={paymentFrequency}
              onChange={(v) => setPaymentFrequency(v as PaymentFrequency)}
              options={[
                { value: "weekly", label: "Weekly" },
                { value: "biweekly", label: "Bi-weekly" },
                { value: "monthly", label: "Monthly" },
                { value: "quarterly", label: "Quarterly" },
                { value: "semiannual", label: "Half-yearly" },
                { value: "annual", label: "Yearly" },
              ]}
            />

            <AdvancedOptions
              isOpen={showAdvanced}
              onToggle={() => setShowAdvanced((prev) => !prev)}
              hasActiveOverrides={hasActiveAdvanced}
            >
              {/* Group: Loan structure */}
              {solveFor === "payment" ? (
                <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                    Repayment structure
                  </p>
                  <UnitSelect
                    id="loan-mode"
                    label="Loan type"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as LoanRepaymentMode)}
                    options={[
                      { value: "amortizing", label: "Regular equal payments" },
                      { value: "interest-only", label: "Pay interest first" },
                      { value: "balloon", label: "Large final payment" },
                      { value: "single-payment", label: "Pay everything at the end" },
                      { value: "flat-rate", label: "Flat-rate loan" },
                    ]}
                  />
                  <p className="text-[12px] text-[var(--color-text-secondary)]">
                    {REPAYMENT_STRUCTURE_DESCRIPTIONS[mode]}
                  </p>

                  {mode === "interest-only" ? (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <UnitSelect
                        id="loan-io-afterward"
                        label="After interest-only period"
                        value={ioAfterward}
                        onChange={(e) => setIoAfterward(e.target.value as InterestOnlyAfterward)}
                        options={[
                          { value: "amortizing", label: "Regular payments afterward" },
                          { value: "balloon", label: "Pay full balance at end" },
                        ]}
                      />
                      {ioAfterward === "amortizing" ? (
                        <NumericInput
                          id="loan-io-periods"
                          label="Interest-only payments"
                          allowDecimal={false}
                          value={ioPeriodsStr}
                          onChange={(e) => setIoPeriodsStr(e.target.value)}
                          error={vIo.valid ? null : vIo.error}
                        />
                      ) : null}
                    </div>
                  ) : null}

                  {mode === "balloon" ? (
                    <NumericInput
                      id="loan-balloon"
                      label="Large final payment"
                      unit={currencySpec.symbol}
                      value={balloonStr}
                      onChange={(e) => setBalloonStr(e.target.value)}
                      error={vBalloon.valid ? null : vBalloon.error}
                    />
                  ) : null}

                  {mode === "single-payment" ? (
                    <UnitSelect
                      id="loan-single-method"
                      label="Interest calculation"
                      value={singleInterestMethod}
                      onChange={(e) =>
                        setSingleInterestMethod(e.target.value as SinglePaymentInterestMethod)
                      }
                      options={[
                        { value: "compound", label: "Compound interest" },
                        { value: "simple", label: "Simple interest" },
                      ]}
                    />
                  ) : null}
                </div>
              ) : null}

              {/* Group: Fees */}
              <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                  Fees
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <NumericInput
                    id="loan-proc-fee"
                    label="Processing fee"
                    unit={procFeeType === "percent" ? "%" : currencySpec.symbol}
                    value={procFeeStr}
                    onChange={(e) => setProcFeeStr(e.target.value)}
                    error={vProc.valid ? null : vProc.error}
                  />
                  <UnitSelect
                    id="loan-proc-type"
                    label="Fee type"
                    value={procFeeType}
                    onChange={(e) => setProcFeeType(e.target.value as "fixed" | "percent")}
                    options={[
                      { value: "fixed", label: "Fixed amount" },
                      { value: "percent", label: "Percentage (%)" },
                    ]}
                  />
                </div>
                <UnitSelect
                  id="loan-fee-treatment"
                  label="Fee payment"
                  value={feeTreatment}
                  onChange={(e) => setFeeTreatment(e.target.value as "upfront" | "financed")}
                  options={[
                    { value: "upfront", label: "Pay upfront" },
                    { value: "financed", label: "Add to loan" },
                  ]}
                />
              </div>

              {/* Group: Extra payments (amortizing only) */}
              {effectiveMode === "amortizing" ? (
                <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                    Extra payments
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <NumericInput
                      id="loan-extra-regular"
                      label="Extra per payment"
                      unit={currencySpec.symbol}
                      value={extraPaymentStr}
                      onChange={(e) => setExtraPaymentStr(e.target.value)}
                      error={vExtra.valid ? null : vExtra.error}
                    />
                    <NumericInput
                      id="loan-extra-onetime"
                      label="One-time extra"
                      unit={currencySpec.symbol}
                      value={oneTimeExtraStr}
                      onChange={(e) => setOneTimeExtraStr(e.target.value)}
                      error={vOneTimeExtra.valid ? null : vOneTimeExtra.error}
                    />
                    <NumericInput
                      id="loan-extra-period"
                      label="Payment #"
                      allowDecimal={false}
                      value={oneTimePeriodStr}
                      onChange={(e) => setOneTimePeriodStr(e.target.value)}
                      error={vOneTimePeriod.valid ? null : vOneTimePeriod.error}
                    />
                  </div>
                </div>
              ) : null}

              {/* Group: Interest settings & dates */}
              <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                  Interest settings &amp; dates
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <UnitSelect
                    id="loan-compounding"
                    label="Interest compounding"
                    value={compoundingPerYear}
                    onChange={(e) =>
                      setCompoundingPerYear(e.target.value as "1" | "2" | "4" | "12" | "365")
                    }
                    options={[
                      { value: "12", label: "Monthly" },
                      { value: "4", label: "Quarterly" },
                      { value: "2", label: "Half-yearly" },
                      { value: "1", label: "Yearly" },
                      { value: "365", label: "Daily" },
                    ]}
                  />
                  <UnitSelect
                    id="loan-rate-convention"
                    label="Quoted rate type"
                    value={rateConvention}
                    onChange={(e) => setRateConvention(e.target.value as RateConvention)}
                    options={[
                      { value: "nominal", label: "Nominal annual rate" },
                      { value: "effective", label: "Effective annual rate (EAR)" },
                    ]}
                  />
                  <div className="space-y-1">
                    <label
                      htmlFor="loan-start-date"
                      className="block text-[13px] font-medium text-[var(--color-text-primary)]"
                    >
                      Loan start date
                    </label>
                    <input
                      id="loan-start-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="min-h-[40px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[14px] text-[var(--color-text-primary)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="loan-first-date"
                      className="block text-[13px] font-medium text-[var(--color-text-primary)]"
                    >
                      First payment date
                    </label>
                    <input
                      id="loan-first-date"
                      type="date"
                      value={firstPaymentDate}
                      onChange={(e) => setFirstPaymentDate(e.target.value)}
                      className="min-h-[40px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[14px] text-[var(--color-text-primary)]"
                    />
                  </div>
                </div>

                {effectiveMode === "amortizing" && solveFor === "payment" ? (
                  <>
                    <UnitSelect
                      id="loan-rate-type"
                      label="Rate schedule"
                      value={interestRateType}
                      onChange={(e) => setInterestRateType(e.target.value as LoanInterestRateType)}
                      options={[
                        { value: "fixed", label: "Fixed rate" },
                        { value: "variable", label: "Variable rate" },
                      ]}
                    />

                    {interestRateType === "variable" ? (
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                            Rate adjustments
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRateChangeDrafts((prev) => [
                                ...prev,
                                {
                                  id: `lrc-${Date.now()}`,
                                  periodStr: "25",
                                  rateStr: "10.5",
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
                                id={`loan-rc-period-${idx}`}
                                label="From payment #"
                                allowDecimal={false}
                                value={draft.periodStr}
                                onChange={(e) =>
                                  setRateChangeDrafts((prev) =>
                                    prev.map((item) =>
                                      item.id === draft.id
                                        ? { ...item, periodStr: e.target.value }
                                        : item
                                    )
                                  )
                                }
                              />
                            </div>
                            <div className="flex-1">
                              <NumericInput
                                id={`loan-rc-rate-${idx}`}
                                label="New rate"
                                unit="%"
                                value={draft.rateStr}
                                onChange={(e) =>
                                  setRateChangeDrafts((prev) =>
                                    prev.map((item) =>
                                      item.id === draft.id
                                        ? { ...item, rateStr: e.target.value }
                                        : item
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
                  </>
                ) : null}
              </div>
            </AdvancedOptions>

            {outcome && !outcome.ok ? <ErrorMessage message={outcome.error.message} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel={primaryLabel}
            primaryTone="indigo"
            primaryValue={primaryValue}
            primarySubtext={
              data
                ? `${FREQUENCY_LABELS[data.paymentFrequency]} · Payoff ${data.payoffDate}`
                : "Enter valid loan parameters"
            }
            steps={steps}
            criticalNotice={effectiveNotice}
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
                    value: formatCurrencyAmount(
                      data.totalPrincipalRepaid + data.totalInterest,
                      currency
                    ),
                  },
                  ...(solveFor === "duration"
                    ? [
                      {
                        label: "Number of payments",
                        value: `${data.totalPeriods}`,
                      },
                      {
                        label: "Final payment",
                        value: formatCurrencyAmount(data.finalPaymentAmount, currency),
                      },
                    ]
                    : []),
                  ...(solveFor === "interest-rate"
                    ? [
                      {
                        label: "Effective annual rate",
                        value: `${data.effectiveAnnualRatePercent.toFixed(2)}%`,
                      },
                    ]
                    : []),
                  ...(data.totalFees > 0
                    ? [
                      {
                        label: "Processing fee",
                        value: formatCurrencyAmount(data.totalFees, currency),
                      },
                    ]
                    : []),
                  ...(data.balloonPayment > 0
                    ? [
                      {
                        label: "Large final payment",
                        value: formatCurrencyAmount(data.balloonPayment, currency),
                        tone: "indigo" as const,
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
                  ...(data.periodsSaved > 0
                    ? [
                      {
                        label: "Payments saved",
                        value: `${data.periodsSaved}`,
                        tone: "positive" as const,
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
                    { name: "Loan amount", value: data.financedPrincipal, color: "#4F46E5" },
                    { name: "Total interest", value: data.totalInterest, color: "#B45309" },
                    ...(data.upfrontFees > 0
                      ? [{ name: "Loan fees", value: data.upfrontFees, color: "#626575" }]
                      : []),
                  ]}
                  currency={currency}
                />
              ) : null
            }
          />
        }
      />

      {data ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <LoanBalanceChart
              data={data.yearlySchedule.map((r) => ({
                label: `Yr ${r.year}`,
                balance: r.closingBalance,
              }))}
              currency={currency}
            />
            <YearlyBreakdownBarChart
              data={data.yearlySchedule.map((r) => ({
                label: `Yr ${r.year}`,
                principal: r.principalPortion + r.extraPayment + r.balloonPayment,
                interest: r.interestPortion,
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
              aria-selected={scheduleTab === "periods"}
              onClick={() => setScheduleTab("periods")}
              className={`min-h-[40px] rounded-[8px] border px-3 text-[13px] font-medium ${scheduleTab === "periods"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)]"
                }`}
            >
              Payment Schedule ({data.schedule.length})
            </button>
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
              Yearly Summary ({data.yearlySchedule.length})
            </button>
          </div>

          {scheduleTab === "periods" ? (
            <ScheduleTable
              title="Loan Repayment Schedule"
              csvFilename="loan-repayment-schedule.csv"
              columns={[
                "Payment #",
                "Payment date",
                "Opening balance",
                "Regular payment",
                "Principal repaid",
                "Interest paid",
                "Extra payment",
                "Closing balance",
              ]}
              rows={data.schedule.map((r) => [
                String(r.period),
                r.paymentDate,
                formatCurrencyAmount(r.openingBalance, currency),
                formatCurrencyAmount(r.scheduledPayment, currency),
                formatCurrencyAmount(r.principalPortion + r.balloonPayment, currency),
                formatCurrencyAmount(r.interestPortion, currency),
                formatCurrencyAmount(r.extraPayment, currency),
                formatCurrencyAmount(r.closingBalance, currency),
              ])}
            />
          ) : (
            <ScheduleTable
              title="Yearly Loan Repayment Summary"
              csvFilename="loan-yearly-summary.csv"
              columns={[
                "Year",
                "Opening balance",
                "Payments total",
                "Principal repaid",
                "Interest paid",
                "Extra payments",
                "Closing balance",
              ]}
              rows={data.yearlySchedule.map((r) => [
                `Year ${r.year}`,
                formatCurrencyAmount(r.openingBalance, currency),
                formatCurrencyAmount(r.scheduledPayment, currency),
                formatCurrencyAmount(r.principalPortion + r.balloonPayment, currency),
                formatCurrencyAmount(r.interestPortion, currency),
                formatCurrencyAmount(r.extraPayment, currency),
                formatCurrencyAmount(r.closingBalance, currency),
              ])}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
