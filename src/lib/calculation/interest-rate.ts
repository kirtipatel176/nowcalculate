import { FinDecimal, type DecimalValue } from "./decimal";

export type RateConvention = "nominal" | "effective";

/**
 * Converts an annual nominal rate (percentage) with `compoundingPerYear` periods/year
 * into an equivalent periodic rate for `paymentsPerYear` periods/year:
 *   r = (1 + j / m)^(m / k) - 1
 */
export function nominalToPeriodicRate(
  annualNominalPercent: number | DecimalValue,
  compoundingPerYear: number,
  paymentsPerYear: number
): DecimalValue {
  const j = new FinDecimal(annualNominalPercent).div(100);
  if (j.isZero()) {
    return new FinDecimal(0);
  }
  if (compoundingPerYear === paymentsPerYear) {
    return j.div(paymentsPerYear);
  }
  const perCompounding = new FinDecimal(1).plus(j.div(compoundingPerYear));
  const exponent = new FinDecimal(compoundingPerYear).div(paymentsPerYear);
  return perCompounding.pow(exponent).minus(1);
}

/**
 * Converts an Effective Annual Rate (EAR %) into a periodic rate for `paymentsPerYear`:
 *   r = (1 + EAR)^(1 / k) - 1
 */
export function earToPeriodicRate(
  earPercent: number | DecimalValue,
  paymentsPerYear: number
): DecimalValue {
  const ear = new FinDecimal(earPercent).div(100);
  if (ear.isZero()) {
    return new FinDecimal(0);
  }
  return new FinDecimal(1).plus(ear).pow(new FinDecimal(1).div(paymentsPerYear)).minus(1);
}

/**
 * Computes Effective Annual Rate (as a percentage, e.g. 12.6825 for 12% nominal monthly)
 * from a periodic rate and number of periods per year.
 */
export function periodicRateToEarPercent(
  periodicRate: DecimalValue,
  periodsPerYear: number
): DecimalValue {
  if (periodicRate.isZero()) {
    return new FinDecimal(0);
  }
  return new FinDecimal(1).plus(periodicRate).pow(periodsPerYear).minus(1).times(100);
}

/**
 * Converts continuous nominal annual rate (j %) to an equivalent periodic rate for `periodsPerYear`:
 *   r = e^(j / k) - 1
 */
export function continuousToPeriodicRate(
  annualNominalPercent: number | DecimalValue,
  periodsPerYear: number
): DecimalValue {
  const j = new FinDecimal(annualNominalPercent).div(100);
  if (j.isZero()) {
    return new FinDecimal(0);
  }
  return j.div(periodsPerYear).exp().minus(1);
}
