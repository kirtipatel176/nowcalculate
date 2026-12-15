import { FinDecimal, type DecimalValue } from "@/lib/calculation/decimal";
import { periodicRateToEarPercent } from "@/lib/calculation/interest-rate";
import { roundDecimal } from "@/lib/calculation/rounding";

/**
 * Numerically stable reducing-balance monthly EMI formula:
 *   - If r == 0: P / n
 *   - Otherwise: P * r * (1 + r)^n / ((1 + r)^n - 1)
 * Uses 34-digit FinDecimal precision to stay accurate even for very small positive rates.
 */
export function computeReducingBalanceEmi(
  principal: DecimalValue,
  monthlyRate: DecimalValue,
  months: number
): DecimalValue {
  if (monthlyRate.isZero()) {
    return principal.div(months);
  }
  const onePlusR = monthlyRate.plus(1);
  const factor = onePlusR.pow(months);
  return principal.times(monthlyRate).times(factor).div(factor.minus(1));
}

/**
 * Flat-rate loan formula:
 * Interest is charged uniformly on the original principal across the entire duration:
 *   Total Interest = P * (annualRatePercent / 100) * (months / 12)
 *   Monthly EMI = (P + Total Interest) / months
 */
export function computeFlatRateEmi(
  principal: DecimalValue,
  annualRatePercent: DecimalValue,
  months: number
): { monthlyEmi: DecimalValue; totalInterest: DecimalValue } {
  const totalInterest = principal
    .times(annualRatePercent.div(100))
    .times(new FinDecimal(months).div(12));
  const monthlyEmi = principal.plus(totalInterest).div(months);
  return { monthlyEmi, totalInterest };
}

/**
 * Solves the implied monthly interest rate (via bounded bisection) for a level monthly payment
 * and converts it to an Effective Annual Rate (%) — i.e., the actual yearly borrowing rate.
 */
export function computeEffectiveAnnualBorrowingRatePercent(
  principal: DecimalValue,
  monthlyPayment: DecimalValue,
  months: number
): number {
  if (principal.lte(0) || months <= 0) {
    return 0;
  }
  const totalPaid = monthlyPayment.times(months);
  if (totalPaid.lte(principal)) {
    return 0;
  }

  let low = new FinDecimal(0);
  let high = new FinDecimal(0.5); // 50% per month upper bound
  const atHigh = computeReducingBalanceEmi(principal, high, months);
  if (atHigh.lt(monthlyPayment)) {
    return roundDecimal(periodicRateToEarPercent(high, 12), 2).toNumber();
  }

  for (let i = 0; i < 80; i += 1) {
    const mid = low.plus(high).div(2);
    const est = computeReducingBalanceEmi(principal, mid, months);
    const diff = est.minus(monthlyPayment);
    if (diff.abs().lt("1e-10")) {
      return roundDecimal(periodicRateToEarPercent(mid, 12), 2).toNumber();
    }
    if (est.lt(monthlyPayment)) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const finalMid = low.plus(high).div(2);
  return roundDecimal(periodicRateToEarPercent(finalMid, 12), 2).toNumber();
}
