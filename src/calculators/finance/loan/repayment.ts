import type { CurrencyCode } from "@/lib/calculation/currency";
import {
  advanceByFrequency,
  formatIsoDate,
  type PaymentFrequency,
} from "@/lib/calculation/date-utils";
import { FinDecimal, type DecimalValue } from "@/lib/calculation/decimal";
import { errResult, okResult, type EngineResult } from "@/lib/calculation/error-types";
import { roundToCurrency } from "@/lib/calculation/rounding";
import type {
  InterestOnlyAfterward,
  LoanInterestRateType,
  LoanRateChange,
  LoanRepaymentMode,
  LoanScheduleRow,
  LoanYearlyRow,
  SinglePaymentInterestMethod,
} from "./types";
import {
  nominalToPeriodicRate,
  earToPeriodicRate,
  type RateConvention,
} from "@/lib/calculation/interest-rate";

/**
 * Payment formula supporting optional balloon balance B remaining after n scheduled payments:
 *   Payment = [P - B / (1 + r)^n] * r / [1 - (1 + r)^(-n)]
 *   When r == 0: Payment = (P - B) / n
 */
export function computePeriodicAmortizingPayment(
  principal: DecimalValue,
  periodicRate: DecimalValue,
  periods: number,
  balloon: DecimalValue = new FinDecimal(0)
): DecimalValue {
  if (periodicRate.isZero()) {
    return principal.minus(balloon).div(periods);
  }
  const onePlusR = periodicRate.plus(1);
  const factorPos = onePlusR.pow(periods);
  const pvBalloon = balloon.div(factorPos);
  const numerator = principal.minus(pvBalloon).times(periodicRate);
  const denominator = new FinDecimal(1).minus(new FinDecimal(1).div(factorPos));
  return numerator.div(denominator);
}

/**
 * Solves affordable principal given a periodic payment, periodic rate, and number of periods.
 */
export function solveAffordablePrincipal(
  payment: DecimalValue,
  periodicRate: DecimalValue,
  periods: number
): DecimalValue {
  if (periodicRate.isZero()) {
    return payment.times(periods);
  }
  const factorNeg = new FinDecimal(1).div(periodicRate.plus(1).pow(periods));
  return payment.times(new FinDecimal(1).minus(factorNeg)).div(periodicRate);
}

/**
 * Solves required whole number of periods for a fixed payment to amortize principal at periodic rate r.
 * Rejects insufficient payments that cannot cover first-period interest (negative amortization).
 */
export function solveRequiredPeriods(
  principal: DecimalValue,
  payment: DecimalValue,
  periodicRate: DecimalValue
): EngineResult<number> {
  if (periodicRate.isZero()) {
    if (payment.lte(0)) {
      return errResult("VALIDATION_ERROR", "Payment must be greater than zero.");
    }
    return okResult(principal.div(payment).ceil().toNumber());
  }

  const firstPeriodInterest = principal.times(periodicRate);
  if (payment.lte(firstPeriodInterest)) {
    return errResult(
      "NEGATIVE_AMORTIZATION",
      `Your payment is too small to repay this loan. It must exceed the first-period interest of ${firstPeriodInterest.toFixed(2)}.`
    );
  }

  // n = -ln(1 - P * r / PMT) / ln(1 + r)
  const ratio = principal.times(periodicRate).div(payment);
  const insideLog = new FinDecimal(1).minus(ratio);
  const nRaw = insideLog.ln().neg().div(periodicRate.plus(1).ln());
  const periods = nRaw.ceil().toNumber();
  if (!Number.isFinite(periods) || periods < 1 || periods > 2600) {
    return errResult(
      "NON_CONVERGENT",
      "Required loan duration exceeds supported 2,600-period limit."
    );
  }
  return okResult(periods);
}

/**
 * Bounded bisection root-finder for implied annual nominal rate (%) given P, payment, and periods.
 * Assumes payment frequency == compounding frequency for implied periodic rate, then annualizes.
 */
export function solveImpliedPeriodicRate(
  principal: DecimalValue,
  payment: DecimalValue,
  periods: number
): EngineResult<DecimalValue> {
  const minTotal = principal;
  const totalPaid = payment.times(periods);
  if (totalPaid.lt(minTotal)) {
    return errResult(
      "NON_CONVERGENT",
      "We cannot calculate an interest rate from these values because total payments are less than the loan amount."
    );
  }
  if (totalPaid.eq(minTotal)) {
    return okResult(new FinDecimal(0));
  }

  let low = new FinDecimal(0);
  let high = new FinDecimal(0.5); // Up to 50% per period

  const paymentAtHigh = computePeriodicAmortizingPayment(principal, high, periods);
  if (paymentAtHigh.lt(payment)) {
    return errResult(
      "NON_CONVERGENT",
      "We cannot calculate an interest rate from these values within supported bounds."
    );
  }

  for (let iter = 0; iter < 90; iter += 1) {
    const mid = low.plus(high).div(2);
    const estPayment = computePeriodicAmortizingPayment(principal, mid, periods);
    const diff = estPayment.minus(payment);
    if (diff.abs().lt("1e-11")) {
      return okResult(mid);
    }
    if (estPayment.lt(payment)) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return okResult(low.plus(high).div(2));
}

function buildLoanYearlySummary(
  schedule: readonly LoanScheduleRow[],
  periodsPerYear: number,
  currency: CurrencyCode
): LoanYearlyRow[] {
  const yearlySchedule: LoanYearlyRow[] = [];
  for (let start = 0; start < schedule.length; start += periodsPerYear) {
    const slice = schedule.slice(start, start + periodsPerYear);
    const yearNumber = Math.floor(start / periodsPerYear) + 1;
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
    const sumExtra = slice.reduce((acc, row) => acc.plus(row.extraPayment), new FinDecimal(0));
    const sumBalloon = slice.reduce((acc, row) => acc.plus(row.balloonPayment), new FinDecimal(0));

    yearlySchedule.push({
      year: yearNumber,
      openingBalance: slice[0].openingBalance,
      scheduledPayment: roundToCurrency(sumScheduled, currency).toNumber(),
      interestPortion: roundToCurrency(sumInterest, currency).toNumber(),
      principalPortion: roundToCurrency(sumPrincipal, currency).toNumber(),
      extraPayment: roundToCurrency(sumExtra, currency).toNumber(),
      balloonPayment: roundToCurrency(sumBalloon, currency).toNumber(),
      closingBalance: slice[slice.length - 1].closingBalance,
    });
  }
  return yearlySchedule;
}

export function buildLoanSchedule(params: {
  mode: LoanRepaymentMode;
  principal: DecimalValue;
  periodicRate: DecimalValue;
  nominalAnnualRatePercent: DecimalValue;
  rateConvention?: RateConvention;
  compoundingPerYear?: number;
  periods: number;
  periodsPerYear: number;
  frequency: PaymentFrequency;
  currency: CurrencyCode;
  firstPaymentDate: Date;
  interestOnlyPeriods: number;
  interestOnlyAfterward?: InterestOnlyAfterward;
  balloonTarget: DecimalValue;
  singlePaymentInterestMethod?: SinglePaymentInterestMethod;
  extraPaymentPerPeriod: DecimalValue;
  oneTimeExtraPaymentAmount?: DecimalValue;
  oneTimeExtraPaymentPeriod?: number;
  interestRateType?: LoanInterestRateType;
  rateChanges?: LoanRateChange[];
}): {
  scheduledPayment: DecimalValue;
  balloonDue: DecimalValue;
  schedule: LoanScheduleRow[];
  yearlySchedule: LoanYearlyRow[];
  totalInterest: DecimalValue;
  totalPrincipalRepaid: DecimalValue;
  payoffDate: string;
} {
  const {
    mode,
    principal,
    periodicRate: initialPeriodicRate,
    nominalAnnualRatePercent,
    rateConvention = "nominal",
    compoundingPerYear = 12,
    periods,
    periodsPerYear,
    frequency,
    currency,
    firstPaymentDate,
    interestOnlyPeriods,
    interestOnlyAfterward = "balloon",
    balloonTarget,
    singlePaymentInterestMethod = "compound",
    extraPaymentPerPeriod,
    oneTimeExtraPaymentAmount = new FinDecimal(0),
    oneTimeExtraPaymentPeriod = 1,
    interestRateType = "fixed",
    rateChanges = [],
  } = params;

  const schedule: LoanScheduleRow[] = [];
  let balance = principal;
  let cumulativeInterest = new FinDecimal(0);
  let cumulativePrincipal = new FinDecimal(0);
  let scheduledPayment = new FinDecimal(0);
  let balloonDue = new FinDecimal(0);

  if (mode === "single-payment") {
    const yearsTotal = new FinDecimal(periods).div(periodsPerYear);
    const simplePeriodicRate = nominalAnnualRatePercent.div(100).div(periodsPerYear);

    for (let p = 1; p <= periods; p += 1) {
      const paymentDate = formatIsoDate(advanceByFrequency(firstPaymentDate, p - 1, frequency));
      const openingBalance = balance;
      if (p < periods) {
        const closingBalance =
          singlePaymentInterestMethod === "simple"
            ? openingBalance.plus(roundToCurrency(principal.times(simplePeriodicRate), currency))
            : openingBalance.plus(
                roundToCurrency(openingBalance.times(initialPeriodicRate), currency)
              );
        schedule.push({
          period: p,
          paymentDate,
          openingBalance: openingBalance.toNumber(),
          scheduledPayment: 0,
          interestPortion: 0,
          principalPortion: 0,
          extraPayment: 0,
          balloonPayment: 0,
          totalPayment: 0,
          closingBalance: closingBalance.toNumber(),
          cumulativeInterest: 0,
        });
        balance = closingBalance;
      } else {
        const exactFinal =
          singlePaymentInterestMethod === "simple"
            ? principal.times(
                new FinDecimal(1).plus(nominalAnnualRatePercent.div(100).times(yearsTotal))
              )
            : principal.times(initialPeriodicRate.plus(1).pow(periods));
        const totalInterest = roundToCurrency(exactFinal.minus(principal), currency);
        const totalDue = principal.plus(totalInterest);
        cumulativeInterest = totalInterest;
        cumulativePrincipal = principal;
        scheduledPayment = totalDue;
        schedule.push({
          period: p,
          paymentDate,
          openingBalance: openingBalance.toNumber(),
          scheduledPayment: totalDue.toNumber(),
          interestPortion: totalInterest.toNumber(),
          principalPortion: principal.toNumber(),
          extraPayment: 0,
          balloonPayment: 0,
          totalPayment: totalDue.toNumber(),
          closingBalance: 0,
          cumulativeInterest: totalInterest.toNumber(),
        });
        balance = new FinDecimal(0);
      }
    }

    return {
      scheduledPayment,
      balloonDue: new FinDecimal(0),
      schedule,
      yearlySchedule: buildLoanYearlySummary(schedule, periodsPerYear, currency),
      totalInterest: cumulativeInterest,
      totalPrincipalRepaid: cumulativePrincipal,
      payoffDate: schedule[schedule.length - 1]?.paymentDate ?? formatIsoDate(firstPaymentDate),
    };
  }

  if (mode === "interest-only" && interestOnlyAfterward === "balloon") {
    const interestPayment = roundToCurrency(principal.times(initialPeriodicRate), currency);
    scheduledPayment = interestPayment;
    balloonDue = principal;

    for (let p = 1; p <= periods; p += 1) {
      const paymentDate = formatIsoDate(advanceByFrequency(firstPaymentDate, p - 1, frequency));
      const openingBalance = balance;
      const interestPortion = interestPayment;
      const isFinal = p === periods;
      const balloonPayment = isFinal ? openingBalance : new FinDecimal(0);
      const totalPayment = interestPortion.plus(balloonPayment);
      const closingBalance = isFinal ? new FinDecimal(0) : openingBalance;

      cumulativeInterest = cumulativeInterest.plus(interestPortion);
      if (isFinal) {
        cumulativePrincipal = openingBalance;
      }

      schedule.push({
        period: p,
        paymentDate,
        openingBalance: openingBalance.toNumber(),
        scheduledPayment: interestPortion.toNumber(),
        interestPortion: interestPortion.toNumber(),
        principalPortion: 0,
        extraPayment: 0,
        balloonPayment: balloonPayment.toNumber(),
        totalPayment: totalPayment.toNumber(),
        closingBalance: closingBalance.toNumber(),
        cumulativeInterest: cumulativeInterest.toNumber(),
      });
      balance = closingBalance;
    }

    return {
      scheduledPayment,
      balloonDue,
      schedule,
      yearlySchedule: buildLoanYearlySummary(schedule, periodsPerYear, currency),
      totalInterest: cumulativeInterest,
      totalPrincipalRepaid: cumulativePrincipal,
      payoffDate: schedule[schedule.length - 1]?.paymentDate ?? formatIsoDate(firstPaymentDate),
    };
  }

  if (mode === "flat-rate") {
    const years = new FinDecimal(periods).div(periodsPerYear);
    const totalFlatInterest = roundToCurrency(
      principal.times(nominalAnnualRatePercent.div(100)).times(years),
      currency
    );
    const fixedPayment = roundToCurrency(principal.plus(totalFlatInterest).div(periods), currency);
    const flatPeriodicInterest = roundToCurrency(totalFlatInterest.div(periods), currency);
    scheduledPayment = fixedPayment;

    for (let p = 1; p <= periods && balance.gt(0); p += 1) {
      const paymentDate = formatIsoDate(advanceByFrequency(firstPaymentDate, p - 1, frequency));
      const openingBalance = balance;
      const isFinal = p === periods;
      const remainingInterest = FinDecimal.max(0, totalFlatInterest.minus(cumulativeInterest));
      const interestPortion = isFinal
        ? remainingInterest
        : FinDecimal.min(flatPeriodicInterest, remainingInterest);
      const payment = isFinal
        ? openingBalance.plus(interestPortion)
        : FinDecimal.min(fixedPayment, openingBalance.plus(interestPortion));
      const principalPortion = FinDecimal.max(0, payment.minus(interestPortion));
      const closingBalance = roundToCurrency(openingBalance.minus(principalPortion), currency);

      cumulativeInterest = cumulativeInterest.plus(interestPortion);
      cumulativePrincipal = cumulativePrincipal.plus(principalPortion);

      schedule.push({
        period: p,
        paymentDate,
        openingBalance: openingBalance.toNumber(),
        scheduledPayment: payment.toNumber(),
        interestPortion: interestPortion.toNumber(),
        principalPortion: principalPortion.toNumber(),
        extraPayment: 0,
        balloonPayment: 0,
        totalPayment: payment.toNumber(),
        closingBalance: closingBalance.toNumber(),
        cumulativeInterest: cumulativeInterest.toNumber(),
      });
      balance = closingBalance;
    }

    return {
      scheduledPayment,
      balloonDue: new FinDecimal(0),
      schedule,
      yearlySchedule: buildLoanYearlySummary(schedule, periodsPerYear, currency),
      totalInterest: cumulativeInterest,
      totalPrincipalRepaid: cumulativePrincipal,
      payoffDate: schedule[schedule.length - 1]?.paymentDate ?? formatIsoDate(firstPaymentDate),
    };
  }

  // Amortizing (including interest-only followed by amortizing) OR Balloon mode
  const effectiveIoPeriods =
    mode === "amortizing" || (mode === "interest-only" && interestOnlyAfterward === "amortizing")
      ? interestOnlyPeriods
      : 0;
  const amortizingPeriods = Math.max(1, periods - effectiveIoPeriods);
  const targetB = mode === "balloon" ? balloonTarget : new FinDecimal(0);

  let currentPeriodicRate = initialPeriodicRate;
  const rawPayment = computePeriodicAmortizingPayment(
    principal,
    currentPeriodicRate,
    amortizingPeriods,
    targetB
  );
  scheduledPayment = roundToCurrency(rawPayment, currency);
  balloonDue = targetB;

  const rateChangeMap = new Map<number, DecimalValue>();
  if (mode === "amortizing" && interestRateType === "variable") {
    for (const rc of rateChanges) {
      if (rc.effectivePeriod >= 2 && rc.effectivePeriod <= periods) {
        const nextPeriodic =
          rateConvention === "effective"
            ? earToPeriodicRate(rc.annualRatePercent, periodsPerYear)
            : nominalToPeriodicRate(rc.annualRatePercent, compoundingPerYear, periodsPerYear);
        rateChangeMap.set(rc.effectivePeriod, nextPeriodic);
      }
    }
  }

  for (let p = 1; p <= periods && balance.gt(0); p += 1) {
    const rateOverride = rateChangeMap.get(p);
    if (rateOverride !== undefined) {
      currentPeriodicRate = rateOverride;
      const remainingPeriods = Math.max(1, periods - p + 1);
      scheduledPayment = roundToCurrency(
        computePeriodicAmortizingPayment(balance, currentPeriodicRate, remainingPeriods, targetB),
        currency
      );
    }

    const paymentDate = formatIsoDate(advanceByFrequency(firstPaymentDate, p - 1, frequency));
    const openingBalance = balance;
    const interestPortion = roundToCurrency(openingBalance.times(currentPeriodicRate), currency);
    const inIoPhase = p <= effectiveIoPeriods;
    const isFinal = p === periods;

    let currentPayment: DecimalValue;
    let principalPortion: DecimalValue;
    let extraPayment = new FinDecimal(0);
    let balloonPayment = new FinDecimal(0);

    if (inIoPhase) {
      currentPayment = interestPortion;
      principalPortion = new FinDecimal(0);
    } else if (isFinal) {
      if (mode === "balloon") {
        currentPayment = FinDecimal.min(
          scheduledPayment,
          FinDecimal.max(interestPortion, openingBalance.plus(interestPortion).minus(targetB))
        );
        principalPortion = FinDecimal.max(0, currentPayment.minus(interestPortion));
        balloonPayment = roundToCurrency(
          FinDecimal.max(0, openingBalance.minus(principalPortion)),
          currency
        );
      } else {
        currentPayment = openingBalance.plus(interestPortion);
        principalPortion = openingBalance;
      }
    } else {
      const maxAmortizable = openingBalance.plus(interestPortion);
      currentPayment = FinDecimal.min(scheduledPayment, maxAmortizable);
      if (currentPayment.lt(interestPortion)) {
        currentPayment = interestPortion;
      }
      principalPortion = currentPayment.minus(interestPortion);
      const remaining = openingBalance
        .minus(principalPortion)
        .minus(mode === "balloon" ? targetB : 0);

      let plannedExtra = extraPaymentPerPeriod;
      if (oneTimeExtraPaymentAmount.gt(0) && p === oneTimeExtraPaymentPeriod) {
        plannedExtra = plannedExtra.plus(oneTimeExtraPaymentAmount);
      }
      if (plannedExtra.gt(0) && remaining.gt(0)) {
        extraPayment = FinDecimal.min(remaining, roundToCurrency(plannedExtra, currency));
      }
    }

    const closingBalance = roundToCurrency(
      FinDecimal.max(
        0,
        openingBalance.minus(principalPortion).minus(extraPayment).minus(balloonPayment)
      ),
      currency
    );
    const totalPayment = currentPayment.plus(extraPayment).plus(balloonPayment);

    cumulativeInterest = cumulativeInterest.plus(interestPortion);
    cumulativePrincipal = cumulativePrincipal
      .plus(principalPortion)
      .plus(extraPayment)
      .plus(balloonPayment);

    schedule.push({
      period: p,
      paymentDate,
      openingBalance: openingBalance.toNumber(),
      scheduledPayment: currentPayment.toNumber(),
      interestPortion: interestPortion.toNumber(),
      principalPortion: principalPortion.toNumber(),
      extraPayment: extraPayment.toNumber(),
      balloonPayment: balloonPayment.toNumber(),
      totalPayment: totalPayment.toNumber(),
      closingBalance: closingBalance.toNumber(),
      cumulativeInterest: cumulativeInterest.toNumber(),
    });
    balance = closingBalance;
  }

  return {
    scheduledPayment,
    balloonDue,
    schedule,
    yearlySchedule: buildLoanYearlySummary(schedule, periodsPerYear, currency),
    totalInterest: cumulativeInterest,
    totalPrincipalRepaid: cumulativePrincipal,
    payoffDate: schedule[schedule.length - 1]?.paymentDate ?? formatIsoDate(firstPaymentDate),
  };
}
