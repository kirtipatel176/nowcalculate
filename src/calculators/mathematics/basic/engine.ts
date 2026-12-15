import { FinDecimal, formatPlainDecimal, type DecimalValue } from "@/lib/calculation/decimal";
import { errResult, okResult, type EngineResult } from "@/lib/calculation/error-types";
import type { BinaryOperator } from "@/calculators/core/basic-calculator";

export function formatHandheldDisplay(raw: string | DecimalValue): string {
  try {
    const dec = raw instanceof FinDecimal ? raw : new FinDecimal(raw);
    if (!dec.isFinite()) {
      return "Error";
    }
    if (dec.isZero()) {
      return "0";
    }
    const abs = dec.abs();
    if (abs.gte("1e12") || (abs.gt(0) && abs.lt("1e-8"))) {
      return dec.toSignificantDigits(10).toString();
    }
    const rounded = dec.toDecimalPlaces(10, FinDecimal.ROUND_HALF_UP);
    const plain = rounded.toFixed();
    const trimmed = plain.includes(".") ? plain.replace(/\.?0+$/, "") : plain;
    const [intPart, fracPart] = trimmed.split(".");
    const sign = intPart.startsWith("-") ? "-" : "";
    const digits = sign ? intPart.slice(1) : intPart;
    const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return fracPart !== undefined ? `${sign}${grouped}.${fracPart}` : `${sign}${grouped}`;
  } catch {
    return "Error";
  }
}

export function applyBinaryOperation(
  left: DecimalValue,
  operator: BinaryOperator,
  right: DecimalValue
): EngineResult<{ value: DecimalValue; plain: string; formatted: string }> {
  let res: DecimalValue;
  switch (operator) {
    case "+":
      res = left.plus(right);
      break;
    case "-":
      res = left.minus(right);
      break;
    case "*":
      res = left.times(right);
      break;
    case "/":
      if (right.isZero()) {
        return errResult("ZERO_DIVISOR", "Cannot divide by zero.");
      }
      res = left.div(right);
      break;
  }

  if (!res.isFinite() || res.abs().gt("1e100")) {
    return errResult("OVERFLOW", "Numeric overflow.");
  }

  const normalized = res.isZero() ? new FinDecimal(0) : res;
  return okResult({
    value: normalized,
    plain: formatPlainDecimal(normalized, 10),
    formatted: formatHandheldDisplay(normalized),
  });
}

/**
 * Contextual percentage calculation for handheld Basic Calculator:
 * - Standalone: 10% -> 0.1
 * - 200 + 10% -> 200 + (200 * 10 / 100) = 220 (returns operand 20)
 * - 200 - 10% -> 200 - (200 * 10 / 100) = 180 (returns operand 20)
 * - 200 * 10% -> 200 * 0.1 = 20 (returns operand 0.1)
 * - 200 / 10% -> 200 / 0.1 = 2000 (returns operand 0.1)
 */
export function computeContextualPercentOperand(
  base: DecimalValue | null,
  operator: BinaryOperator | null,
  entry: DecimalValue
): DecimalValue {
  const ratio = entry.div(100);
  if (base !== null && (operator === "+" || operator === "-")) {
    return base.times(ratio);
  }
  return ratio;
}
