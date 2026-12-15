import { getCurrencySpec, type CurrencyCode } from "./currency";
import { FinDecimal, type DecimalValue } from "./decimal";

/**
 * Financial settlement rounding policy:
 * Round Half Up (`Decimal.ROUND_HALF_UP`) to the currency's official minor unit
 * (0 for JPY, 2 for USD/INR/EUR/GBP, 3 for KWD).
 */
export function roundToCurrency(
  value: DecimalValue,
  currencyCode: CurrencyCode = "USD"
): DecimalValue {
  const { minorUnits } = getCurrencySpec(currencyCode);
  const rounded = value.toDecimalPlaces(minorUnits, FinDecimal.ROUND_HALF_UP);
  return rounded.isZero() ? new FinDecimal(0) : rounded;
}

export function roundDecimal(value: DecimalValue, places: number): DecimalValue {
  const rounded = value.toDecimalPlaces(places, FinDecimal.ROUND_HALF_UP);
  return rounded.isZero() ? new FinDecimal(0) : rounded;
}

export function currencyEpsilon(currencyCode: CurrencyCode = "USD"): DecimalValue {
  const { minorUnits } = getCurrencySpec(currencyCode);
  return new FinDecimal(10).pow(-minorUnits);
}
