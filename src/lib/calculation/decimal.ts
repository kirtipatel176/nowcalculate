import Decimal from "decimal.js";

/**
 * Configure high-precision base-10 arithmetic (34 significant digits, IEEE 754-2008 decimal128 equivalent)
 * with HALF_UP rounding for financial and mathematical calculations.
 */
export const FinDecimal = Decimal.clone({
  precision: 34,
  rounding: Decimal.ROUND_HALF_UP,
});

export type DecimalValue = InstanceType<typeof FinDecimal>;

export function d(value: string | number | Decimal): DecimalValue {
  return new FinDecimal(value);
}

export function formatPlainDecimal(dec: DecimalValue, maxFractionDigits = 10): string {
  if (!dec.isFinite()) {
    return "Error";
  }
  if (dec.isZero()) {
    return "0";
  }
  const abs = dec.abs();
  if (abs.gte("1e15") || (abs.gt(0) && abs.lt("1e-10"))) {
    return dec.toSignificantDigits(12).toString();
  }
  const rounded = dec.toDecimalPlaces(maxFractionDigits, FinDecimal.ROUND_HALF_UP);
  const fixed = rounded.toFixed();
  return fixed.includes(".") ? fixed.replace(/\.?0+$/, "") : fixed;
}
