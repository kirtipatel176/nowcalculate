import { addMonths } from "date-fns";
import type { CurrencyCode } from "@/lib/calculation/currency";
import { formatIsoDate } from "@/lib/calculation/date-utils";
import { FinDecimal, type DecimalValue } from "@/lib/calculation/decimal";
import { roundToCurrency } from "@/lib/calculation/rounding";
import { computeFlatRateEmi, computeReducingBalanceEmi } from "./formulas";
import type {
  EmiAmortizationRow,
  EmiCalculationMode,
  EmiInterestRateType,
  EmiRateChange,
  EmiYearlyRow,
  PrepaymentStrategy,
} from "./types";

interface ScheduleConfig {
  principal: DecimalValue;
  annualRatePercent: DecimalValue;
  tenureMonths: number;
  currency: CurrencyCode;
  mode: EmiCalculationMode;
  interestRateType?: EmiInterestRateType;
  rateChanges?: EmiRateChange[];
  firstPaymentDate: Date;
  extraMonthlyPayment: DecimalValue;
  oneTimePrepaymentAmount: DecimalValue;
  oneTimePrepaymentMonth: number;
  recurringAnnualPrepayment: DecimalValue;
  prepaymentStrategy: PrepaymentStrategy;
}

export function buildEmiSchedule(config: ScheduleConfig): {
  initialEmi: DecimalValue;
  revisedEmi: DecimalValue | null;
  monthlySchedule: EmiAmortizationRow[];
  yearlySchedule: EmiYearlyRow[];
  totalInterest: DecimalValue;
  totalPrincipalPaid: DecimalValue;
  totalScheduledPayment: DecimalValue;
  payoffDate: string;
} {
  const {
    principal,
    annualRatePercent,
    tenureMonths,
    currency,
    mode,
    interestRateType = "fixed",
    rateChanges = [],
    firstPaymentDate,
    extraMonthlyPayment,
    oneTimePrepaymentAmount,
    oneTimePrepaymentMonth,
    recurringAnnualPrepayment,
    prepaymentStrategy,
  } = config;

  // Map user-defined rate changes by effective month (only for reducing-balance variable rate)
  const rateChangeMap = new Map<number, DecimalValue>();
  if (mode === "reducing-balance" && interestRateType === "variable") {
    for (const change of rateChanges) {
      if (change.effectiveMonth >= 2 && change.effectiveMonth <= tenureMonths) {
        rateChangeMap.set(change.effectiveMonth, new FinDecimal(change.annualRatePercent));
      }
    }
  }

  let currentAnnualRatePercent = annualRatePercent;
  let monthlyRate = currentAnnualRatePercent.div(1200);
  const rawInitialEmi =
    mode === "reducing-balance"
      ? computeReducingBalanceEmi(principal, monthlyRate, tenureMonths)
      : computeFlatRateEmi(principal, annualRatePercent, tenureMonths).monthlyEmi;

  let currentScheduledPayment = roundToCurrency(rawInitialEmi, currency);
  const flatTotalInterest =
    mode === "flat-rate"
      ? roundToCurrency(
          computeFlatRateEmi(principal, annualRatePercent, tenureMonths).totalInterest,
          currency
        )
      : new FinDecimal(0);
  const flatPeriodicInterest =
    mode === "flat-rate"
      ? roundToCurrency(flatTotalInterest.div(tenureMonths), currency)
      : new FinDecimal(0);

  let balance = principal;
  let cumulativeInterest = new FinDecimal(0);
  let cumulativePrincipal = new FinDecimal(0);
  let totalScheduledPayment = new FinDecimal(0);
  let revisedEmi: DecimalValue | null = null;

  const monthlySchedule: EmiAmortizationRow[] = [];

  for (let period = 1; period <= tenureMonths && balance.gt(0); period += 1) {
    // Apply user-defined rate change at the start of the effective month (reducing-balance only)
    const scheduledRateOverride = rateChangeMap.get(period);
    if (scheduledRateOverride !== undefined) {
      currentAnnualRatePercent = scheduledRateOverride;
      monthlyRate = currentAnnualRatePercent.div(1200);
      const remainingMonths = tenureMonths - period + 1;
      currentScheduledPayment = roundToCurrency(
        computeReducingBalanceEmi(balance, monthlyRate, remainingMonths),
        currency
      );
      revisedEmi = currentScheduledPayment;
    }

    const paymentDate = formatIsoDate(addMonths(firstPaymentDate, period - 1));
    const openingBalance = balance;

    let interestPortion: DecimalValue;
    if (mode === "reducing-balance") {
      interestPortion = roundToCurrency(openingBalance.times(monthlyRate), currency);
    } else {
      // On the last period of a flat-rate schedule, reconcile remaining flat interest
      const remainingFlat = flatTotalInterest.minus(cumulativeInterest);
      interestPortion =
        period === tenureMonths
          ? FinDecimal.max(0, remainingFlat)
          : FinDecimal.min(flatPeriodicInterest, FinDecimal.max(0, remainingFlat));
    }

    const isFinalScheduled = period === tenureMonths;
    const maxPayableScheduled = openingBalance.plus(interestPortion);

    // Final installment adjustment: cap or settle residual rounding cleanly to 0 balance
    let scheduledPayment = isFinalScheduled
      ? maxPayableScheduled
      : FinDecimal.min(currentScheduledPayment, maxPayableScheduled);

    // Guard against scheduled payment failing to cover interest
    if (scheduledPayment.lt(interestPortion)) {
      scheduledPayment = interestPortion;
    }

    const principalPortion = scheduledPayment.minus(interestPortion);
    const remainingAfterScheduled = openingBalance.minus(principalPortion);

    // Flat-rate early repayment is disabled unless interest rebate rules are explicitly implemented
    let plannedExtra = new FinDecimal(0);
    if (mode === "reducing-balance") {
      plannedExtra = extraMonthlyPayment;
      if (oneTimePrepaymentAmount.gt(0) && period === oneTimePrepaymentMonth) {
        plannedExtra = plannedExtra.plus(oneTimePrepaymentAmount);
      }
      if (recurringAnnualPrepayment.gt(0) && period % 12 === 0) {
        plannedExtra = plannedExtra.plus(recurringAnnualPrepayment);
      }
    }

    const additionalPayment = FinDecimal.min(
      FinDecimal.max(0, remainingAfterScheduled),
      roundToCurrency(plannedExtra, currency)
    );

    const closingBalance = roundToCurrency(
      remainingAfterScheduled.minus(additionalPayment),
      currency
    );
    const totalPayment = scheduledPayment.plus(additionalPayment);

    cumulativeInterest = cumulativeInterest.plus(interestPortion);
    cumulativePrincipal = cumulativePrincipal.plus(principalPortion).plus(additionalPayment);
    totalScheduledPayment = totalScheduledPayment.plus(totalPayment);

    monthlySchedule.push({
      period,
      paymentDate,
      openingBalance: openingBalance.toNumber(),
      scheduledPayment: scheduledPayment.toNumber(),
      interestPortion: interestPortion.toNumber(),
      principalPortion: principalPortion.toNumber(),
      additionalPayment: additionalPayment.toNumber(),
      totalPayment: totalPayment.toNumber(),
      closingBalance: closingBalance.toNumber(),
      cumulativeInterest: cumulativeInterest.toNumber(),
      cumulativePrincipal: cumulativePrincipal.toNumber(),
    });

    balance = closingBalance;

    // For reduce-emi strategy in reducing-balance mode, recalculate scheduled EMI when prepayments occur
    if (
      mode === "reducing-balance" &&
      prepaymentStrategy === "reduce-emi" &&
      additionalPayment.gt(0) &&
      balance.gt(0) &&
      tenureMonths - period > 0
    ) {
      const nextRawEmi = computeReducingBalanceEmi(balance, monthlyRate, tenureMonths - period);
      currentScheduledPayment = roundToCurrency(nextRawEmi, currency);
      revisedEmi = currentScheduledPayment;
    }
  }

  // Aggregate monthly schedule into yearly breakdown
  const yearlySchedule: EmiYearlyRow[] = [];
  for (let start = 0; start < monthlySchedule.length; start += 12) {
    const slice = monthlySchedule.slice(start, start + 12);
    const yearNumber = Math.floor(start / 12) + 1;
    const sumScheduled = slice.reduce(
      (acc, row) => acc.plus(row.scheduledPayment),
      new FinDecimal(0)
    );
    const sumInterest = slice.reduce(
      (acc, row) => acc.plus(row.interestPortion),
      new FinDecimal(0)
    );
    const sumPrincipal = slice.reduce(
      (acc, row) => acc.plus(row.principalPortion),
      new FinDecimal(0)
    );
    const sumAdditional = slice.reduce(
      (acc, row) => acc.plus(row.additionalPayment),
      new FinDecimal(0)
    );

    yearlySchedule.push({
      year: yearNumber,
      openingBalance: slice[0].openingBalance,
      scheduledPayment: roundToCurrency(sumScheduled, currency).toNumber(),
      interestPortion: roundToCurrency(sumInterest, currency).toNumber(),
      principalPortion: roundToCurrency(sumPrincipal, currency).toNumber(),
      additionalPayment: roundToCurrency(sumAdditional, currency).toNumber(),
      closingBalance: slice[slice.length - 1].closingBalance,
    });
  }

  const payoffDate =
    monthlySchedule.length > 0
      ? monthlySchedule[monthlySchedule.length - 1].paymentDate
      : formatIsoDate(firstPaymentDate);

  return {
    initialEmi: roundToCurrency(rawInitialEmi, currency),
    revisedEmi,
    monthlySchedule,
    yearlySchedule,
    totalInterest: roundToCurrency(cumulativeInterest, currency),
    totalPrincipalPaid: roundToCurrency(cumulativePrincipal, currency),
    totalScheduledPayment: roundToCurrency(totalScheduledPayment, currency),
    payoffDate,
  };
}
