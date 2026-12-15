import { addMonths } from "date-fns";
import { parseStrictIsoDate } from "@/lib/calculation/date-utils";
import { FinDecimal } from "@/lib/calculation/decimal";
import { errResult, okResult, type EngineResult } from "@/lib/calculation/error-types";
import { roundToCurrency } from "@/lib/calculation/rounding";
import { buildEmiSchedule } from "./amortization";
import { computeEffectiveAnnualBorrowingRatePercent } from "./formulas";
import { emiInputSchema } from "./schema";
import type { EmiCalculatorInput, EmiCalculatorOutput, EmiMethodComparison } from "./types";

const DEFAULT_START_DATE = "2026-12-15";

export function calculateEmiAdvanced(
  rawInput: EmiCalculatorInput
): EngineResult<EmiCalculatorOutput> {
  const parsed = emiInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return errResult("VALIDATION_ERROR", issue.message, issue.path[0]?.toString());
  }

  const input = parsed.data;
  const tenureMonths = input.tenureUnit === "years" ? input.tenureValue * 12 : input.tenureValue;

  const grossLoan = new FinDecimal(input.loanAmount);
  const downPayment = roundToCurrency(new FinDecimal(input.downPayment), input.currency);
  const netPrincipal = roundToCurrency(grossLoan.minus(downPayment), input.currency);

  const rawFee =
    input.processingFeeType === "percent"
      ? netPrincipal.times(new FinDecimal(input.processingFeeValue).div(100))
      : new FinDecimal(input.processingFeeValue);
  const totalFees = roundToCurrency(rawFee, input.currency);
  const upfrontFees = input.feeTreatment === "upfront" ? totalFees : new FinDecimal(0);
  const financedFees = input.feeTreatment === "financed" ? totalFees : new FinDecimal(0);
  const financedPrincipal = netPrincipal.plus(financedFees);

  const start = parseStrictIsoDate(input.startDate ?? DEFAULT_START_DATE) ?? new Date(2026, 11, 15);
  const firstPayment = input.firstPaymentDate
    ? (parseStrictIsoDate(input.firstPaymentDate) ?? addMonths(start, 1))
    : addMonths(start, 1);

  const annualRateDec = new FinDecimal(input.annualRatePercent);

  // Baseline schedule (no prepayments) to quantify interest & months saved
  const baseline = buildEmiSchedule({
    principal: financedPrincipal,
    annualRatePercent: annualRateDec,
    tenureMonths,
    currency: input.currency,
    mode: input.calculationMode,
    interestRateType: input.interestRateType,
    rateChanges: input.rateChanges,
    firstPaymentDate: firstPayment,
    extraMonthlyPayment: new FinDecimal(0),
    oneTimePrepaymentAmount: new FinDecimal(0),
    oneTimePrepaymentMonth: 1,
    recurringAnnualPrepayment: new FinDecimal(0),
    prepaymentStrategy: "reduce-tenure",
  });

  const hasPrepayments =
    input.calculationMode === "reducing-balance" &&
    (input.extraMonthlyPayment > 0 ||
      input.oneTimePrepaymentAmount > 0 ||
      input.recurringAnnualPrepayment > 0);

  const actual = hasPrepayments
    ? buildEmiSchedule({
        principal: financedPrincipal,
        annualRatePercent: annualRateDec,
        tenureMonths,
        currency: input.currency,
        mode: input.calculationMode,
        interestRateType: input.interestRateType,
        rateChanges: input.rateChanges,
        firstPaymentDate: firstPayment,
        extraMonthlyPayment: new FinDecimal(input.extraMonthlyPayment),
        oneTimePrepaymentAmount: new FinDecimal(input.oneTimePrepaymentAmount),
        oneTimePrepaymentMonth: input.oneTimePrepaymentMonth,
        recurringAnnualPrepayment: new FinDecimal(input.recurringAnnualPrepayment),
        prepaymentStrategy: input.prepaymentStrategy,
      })
    : baseline;

  // Automatic comparison between Reducing Balance and Flat Rate for the same principal, rate, and duration
  const reducingCompare =
    input.calculationMode === "reducing-balance" &&
    !hasPrepayments &&
    input.interestRateType === "fixed"
      ? baseline
      : buildEmiSchedule({
          principal: financedPrincipal,
          annualRatePercent: annualRateDec,
          tenureMonths,
          currency: input.currency,
          mode: "reducing-balance",
          interestRateType: "fixed",
          rateChanges: [],
          firstPaymentDate: firstPayment,
          extraMonthlyPayment: new FinDecimal(0),
          oneTimePrepaymentAmount: new FinDecimal(0),
          oneTimePrepaymentMonth: 1,
          recurringAnnualPrepayment: new FinDecimal(0),
          prepaymentStrategy: "reduce-tenure",
        });

  const flatCompare =
    input.calculationMode === "flat-rate"
      ? baseline
      : buildEmiSchedule({
          principal: financedPrincipal,
          annualRatePercent: annualRateDec,
          tenureMonths,
          currency: input.currency,
          mode: "flat-rate",
          interestRateType: "fixed",
          rateChanges: [],
          firstPaymentDate: firstPayment,
          extraMonthlyPayment: new FinDecimal(0),
          oneTimePrepaymentAmount: new FinDecimal(0),
          oneTimePrepaymentMonth: 1,
          recurringAnnualPrepayment: new FinDecimal(0),
          prepaymentStrategy: "reduce-tenure",
        });

  const reducingActualRate = computeEffectiveAnnualBorrowingRatePercent(
    financedPrincipal,
    reducingCompare.initialEmi,
    tenureMonths
  );
  const flatActualRate = computeEffectiveAnnualBorrowingRatePercent(
    financedPrincipal,
    flatCompare.initialEmi,
    tenureMonths
  );

  const comparison: EmiMethodComparison = {
    reducingMonthlyEmi: reducingCompare.initialEmi.toNumber(),
    reducingTotalInterest: reducingCompare.totalInterest.toNumber(),
    reducingTotalRepayment: reducingCompare.totalScheduledPayment.toNumber(),
    reducingActualYearlyRatePercent: reducingActualRate,
    flatMonthlyEmi: flatCompare.initialEmi.toNumber(),
    flatTotalInterest: flatCompare.totalInterest.toNumber(),
    flatTotalRepayment: flatCompare.totalScheduledPayment.toNumber(),
    flatActualYearlyRatePercent: flatActualRate,
    monthlyPaymentDifference: roundToCurrency(
      flatCompare.initialEmi.minus(reducingCompare.initialEmi),
      input.currency
    ).toNumber(),
    totalInterestDifference: roundToCurrency(
      flatCompare.totalInterest.minus(reducingCompare.totalInterest),
      input.currency
    ).toNumber(),
  };

  const actualYearlyBorrowingRatePercent =
    input.calculationMode === "flat-rate" ? flatActualRate : reducingActualRate;

  const interestSaved = roundToCurrency(
    FinDecimal.max(0, baseline.totalInterest.minus(actual.totalInterest)),
    input.currency
  );
  const monthsSaved = Math.max(0, baseline.monthlySchedule.length - actual.monthlySchedule.length);
  const totalBorrowingCost = roundToCurrency(actual.totalInterest.plus(totalFees), input.currency);
  const totalCashOutflow = roundToCurrency(
    downPayment.plus(upfrontFees).plus(actual.totalScheduledPayment),
    input.currency
  );

  return okResult({
    currency: input.currency,
    calculationMode: input.calculationMode,
    grossLoanAmount: grossLoan.toNumber(),
    downPayment: downPayment.toNumber(),
    netPrincipal: netPrincipal.toNumber(),
    financedPrincipal: financedPrincipal.toNumber(),
    totalFees: totalFees.toNumber(),
    upfrontFees: upfrontFees.toNumber(),
    financedFees: financedFees.toNumber(),
    monthlyEmi: actual.initialEmi.toNumber(),
    revisedEmi: actual.revisedEmi ? actual.revisedEmi.toNumber() : null,
    tenureMonths,
    actualMonths: actual.monthlySchedule.length,
    monthsSaved,
    totalInterest: actual.totalInterest.toNumber(),
    baselineTotalInterest: baseline.totalInterest.toNumber(),
    interestSaved: interestSaved.toNumber(),
    totalScheduledRepayment: actual.totalScheduledPayment.toNumber(),
    totalBorrowingCost: totalBorrowingCost.toNumber(),
    totalCashOutflow: totalCashOutflow.toNumber(),
    actualYearlyBorrowingRatePercent,
    payoffDate: actual.payoffDate,
    comparison,
    monthlySchedule: actual.monthlySchedule,
    yearlySchedule: actual.yearlySchedule,
  });
}
