import {
  advanceByFrequency,
  parseStrictIsoDate,
  periodsPerYearForFrequency,
} from "@/lib/calculation/date-utils";
import { FinDecimal } from "@/lib/calculation/decimal";
import { errResult, okResult, type EngineResult } from "@/lib/calculation/error-types";
import {
  earToPeriodicRate,
  nominalToPeriodicRate,
  periodicRateToEarPercent,
} from "@/lib/calculation/interest-rate";
import { roundDecimal, roundToCurrency } from "@/lib/calculation/rounding";
import {
  buildLoanSchedule,
  solveAffordablePrincipal,
  solveImpliedPeriodicRate,
  solveRequiredPeriods,
} from "./repayment";
import { loanInputSchema } from "./schema";
import type { LoanCalculatorInput, LoanCalculatorOutput } from "./types";

const DEFAULT_START_DATE = "2026-12-15";

export function calculateLoanAdvanced(
  rawInput: LoanCalculatorInput
): EngineResult<LoanCalculatorOutput> {
  const parsed = loanInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return errResult("VALIDATION_ERROR", issue.message, issue.path[0]?.toString());
  }

  const input = parsed.data;
  const periodsPerYear = periodsPerYearForFrequency(input.paymentFrequency);
  let totalPeriods = Math.round(input.durationYears * periodsPerYear);

  const basePrincipalDec = new FinDecimal(input.principal);
  const rawProcessingFee =
    input.processingFeeType === "percent"
      ? basePrincipalDec.times(new FinDecimal(input.processingFee).div(100))
      : new FinDecimal(input.processingFee);

  const totalFees = roundToCurrency(
    new FinDecimal(input.originationFee).plus(rawProcessingFee),
    input.currency
  );
  const upfrontFees = input.feeTreatment === "upfront" ? totalFees : new FinDecimal(0);
  const financedFees = input.feeTreatment === "financed" ? totalFees : new FinDecimal(0);

  let effectivePrincipal = roundToCurrency(basePrincipalDec.plus(financedFees), input.currency);
  let nominalAnnualRatePercent = new FinDecimal(input.annualRatePercent);
  let periodicRate =
    input.rateConvention === "effective"
      ? earToPeriodicRate(input.annualRatePercent, periodsPerYear)
      : nominalToPeriodicRate(input.annualRatePercent, input.compoundingPerYear, periodsPerYear);

  let solvedValue = 0;
  let solvedLabel = "Your payment amount";

  if (input.solveFor === "principal" && input.targetPayment !== undefined) {
    const solvedP = solveAffordablePrincipal(
      new FinDecimal(input.targetPayment),
      periodicRate,
      totalPeriods
    );
    effectivePrincipal = roundToCurrency(solvedP, input.currency);
    solvedValue = effectivePrincipal.toNumber();
    solvedLabel = "Estimated amount you can borrow";
  } else if (input.solveFor === "duration" && input.targetPayment !== undefined) {
    const solvedN = solveRequiredPeriods(
      effectivePrincipal,
      new FinDecimal(input.targetPayment),
      periodicRate
    );
    if (!solvedN.ok) {
      return errResult(solvedN.error.code, solvedN.error.message, "targetPayment");
    }
    totalPeriods = solvedN.data;
    solvedValue = totalPeriods;
    solvedLabel = "Estimated time to repay your loan";
  } else if (input.solveFor === "interest-rate" && input.targetPayment !== undefined) {
    const solvedR = solveImpliedPeriodicRate(
      effectivePrincipal,
      new FinDecimal(input.targetPayment),
      totalPeriods
    );
    if (!solvedR.ok) {
      return errResult(solvedR.error.code, solvedR.error.message, "targetPayment");
    }
    periodicRate = solvedR.data;
    nominalAnnualRatePercent = roundDecimal(periodicRate.times(periodsPerYear).times(100), 4);
    solvedValue = nominalAnnualRatePercent.toNumber();
    solvedLabel = "Estimated annual interest rate";
  }

  const startDate =
    parseStrictIsoDate(input.startDate ?? DEFAULT_START_DATE) ?? new Date(2026, 11, 15);
  const firstPaymentDate = input.firstPaymentDate
    ? (parseStrictIsoDate(input.firstPaymentDate) ??
      advanceByFrequency(startDate, 1, input.paymentFrequency))
    : advanceByFrequency(startDate, 1, input.paymentFrequency);

  const hasExtraPayments =
    (input.mode === "amortizing" || input.mode === "balloon") &&
    (input.extraPaymentPerPeriod > 0 || input.oneTimeExtraPaymentAmount > 0);

  const built = buildLoanSchedule({
    mode: input.mode,
    principal: effectivePrincipal,
    periodicRate,
    nominalAnnualRatePercent,
    rateConvention: input.rateConvention,
    compoundingPerYear: input.compoundingPerYear,
    periods: totalPeriods,
    periodsPerYear,
    frequency: input.paymentFrequency,
    currency: input.currency,
    firstPaymentDate,
    interestOnlyPeriods: input.interestOnlyPeriods,
    interestOnlyAfterward: input.interestOnlyAfterward,
    balloonTarget: roundToCurrency(new FinDecimal(input.balloonAmount), input.currency),
    singlePaymentInterestMethod: input.singlePaymentInterestMethod,
    extraPaymentPerPeriod: new FinDecimal(input.extraPaymentPerPeriod),
    oneTimeExtraPaymentAmount: new FinDecimal(input.oneTimeExtraPaymentAmount),
    oneTimeExtraPaymentPeriod: input.oneTimeExtraPaymentPeriod,
    interestRateType: input.interestRateType,
    rateChanges: input.rateChanges,
  });

  const baseline = hasExtraPayments
    ? buildLoanSchedule({
        mode: input.mode,
        principal: effectivePrincipal,
        periodicRate,
        nominalAnnualRatePercent,
        rateConvention: input.rateConvention,
        compoundingPerYear: input.compoundingPerYear,
        periods: totalPeriods,
        periodsPerYear,
        frequency: input.paymentFrequency,
        currency: input.currency,
        firstPaymentDate,
        interestOnlyPeriods: input.interestOnlyPeriods,
        interestOnlyAfterward: input.interestOnlyAfterward,
        balloonTarget: roundToCurrency(new FinDecimal(input.balloonAmount), input.currency),
        singlePaymentInterestMethod: input.singlePaymentInterestMethod,
        extraPaymentPerPeriod: new FinDecimal(0),
        oneTimeExtraPaymentAmount: new FinDecimal(0),
        oneTimeExtraPaymentPeriod: 1,
        interestRateType: input.interestRateType,
        rateChanges: input.rateChanges,
      })
    : built;

  if (input.solveFor === "payment") {
    solvedValue = built.scheduledPayment.toNumber();
    solvedLabel = "Your payment amount";
  }

  const earPercent = roundDecimal(periodicRateToEarPercent(periodicRate, periodsPerYear), 4);
  const totalBorrowingCost = roundToCurrency(built.totalInterest.plus(totalFees), input.currency);
  const finalPaymentAmount =
    built.schedule.length > 0 ? built.schedule[built.schedule.length - 1].totalPayment : 0;
  const interestSaved = roundToCurrency(
    FinDecimal.max(0, baseline.totalInterest.minus(built.totalInterest)),
    input.currency
  ).toNumber();
  const periodsSaved = Math.max(0, baseline.schedule.length - built.schedule.length);

  return okResult({
    currency: input.currency,
    mode: input.mode,
    solveFor: input.solveFor,
    paymentFrequency: input.paymentFrequency,
    periodsPerYear,
    totalPeriods: built.schedule.length,
    financedPrincipal: effectivePrincipal.toNumber(),
    totalFees: totalFees.toNumber(),
    upfrontFees: upfrontFees.toNumber(),
    financedFees: financedFees.toNumber(),
    scheduledPayment: built.scheduledPayment.toNumber(),
    finalPaymentAmount,
    solvedValue,
    solvedLabel,
    balloonPayment: built.balloonDue.toNumber(),
    totalInterest: built.totalInterest.toNumber(),
    totalPrincipalRepaid: built.totalPrincipalRepaid.toNumber(),
    totalBorrowingCost: totalBorrowingCost.toNumber(),
    interestSaved,
    periodsSaved,
    effectiveAnnualRatePercent: earPercent.toNumber(),
    nominalRatePercent: roundDecimal(nominalAnnualRatePercent, 4).toNumber(),
    payoffDate: built.payoffDate,
    schedule: built.schedule,
    yearlySchedule: built.yearlySchedule,
  });
}
