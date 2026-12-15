import Decimal from "decimal.js";
import { normalizePlainDecimal } from "@/calculators/core/basic-calculator";

export type CalcOutcome<T> = { ok: true; data: T } | { ok: false; error: string };

export type PercentageMode =
  | "percent-of"
  | "what-percent"
  | "find-original"
  | "percent-change"
  | "increase-by"
  | "decrease-by"
  | "percent-difference"
  | "reverse-change"
  | "percentage-points";

function validateFinite(values: readonly number[]): boolean {
  return values.every((v) => Number.isFinite(v));
}

export function calculatePercentOf(
  percent: number,
  total: number
): CalcOutcome<{ value: number; formatted: string }> {
  if (!validateFinite([percent, total])) {
    return { ok: false, error: "Enter valid finite numbers." };
  }
  const result = new Decimal(percent).div(100).times(total);
  return {
    ok: true,
    data: { value: result.toNumber(), formatted: normalizePlainDecimal(result) },
  };
}

export function calculateWhatPercent(
  part: number,
  whole: number
): CalcOutcome<{ value: number; formatted: string }> {
  if (!validateFinite([part, whole])) {
    return { ok: false, error: "Enter valid finite numbers." };
  }
  if (whole === 0) {
    return { ok: false, error: "Reference value cannot be zero." };
  }
  const result = new Decimal(part).div(whole).times(100);
  return {
    ok: true,
    data: { value: result.toNumber(), formatted: normalizePlainDecimal(result) },
  };
}

export function calculateOriginalFromPercent(
  knownAmount: number,
  percent: number
): CalcOutcome<{ value: number; formatted: string }> {
  if (!validateFinite([knownAmount, percent])) {
    return { ok: false, error: "Enter valid finite numbers." };
  }
  if (percent === 0) {
    return {
      ok: false,
      error: "Percentage cannot be zero because the original number is undefined.",
    };
  }
  const result = new Decimal(knownAmount).times(100).div(percent);
  return {
    ok: true,
    data: { value: result.toNumber(), formatted: normalizePlainDecimal(result) },
  };
}

export function calculatePercentChange(
  fromValue: number,
  toValue: number
): CalcOutcome<{ value: number; formatted: string; direction: "increase" | "decrease" | "none" }> {
  if (!validateFinite([fromValue, toValue])) {
    return { ok: false, error: "Enter valid finite numbers." };
  }
  if (fromValue === 0) {
    return { ok: false, error: "Original value cannot be zero for percentage change." };
  }
  if (fromValue < 0) {
    return {
      ok: false,
      error: "Enter a positive original value for standard percentage increase or decrease.",
    };
  }
  const result = new Decimal(toValue).minus(fromValue).div(fromValue).times(100);
  const direction = result.gt(0) ? "increase" : result.lt(0) ? "decrease" : "none";
  return {
    ok: true,
    data: { value: result.toNumber(), formatted: normalizePlainDecimal(result), direction },
  };
}

export function calculateIncreaseByPercent(
  originalValue: number,
  percent: number
): CalcOutcome<{ value: number; formatted: string; deltaFormatted: string }> {
  if (!validateFinite([originalValue, percent])) {
    return { ok: false, error: "Enter valid finite numbers." };
  }
  const factor = new Decimal(1).plus(new Decimal(percent).div(100));
  const result = new Decimal(originalValue).times(factor);
  const delta = result.minus(originalValue);
  return {
    ok: true,
    data: {
      value: result.toNumber(),
      formatted: normalizePlainDecimal(result),
      deltaFormatted: normalizePlainDecimal(delta),
    },
  };
}

export function calculateDecreaseByPercent(
  originalValue: number,
  percent: number
): CalcOutcome<{ value: number; formatted: string; deltaFormatted: string }> {
  if (!validateFinite([originalValue, percent])) {
    return { ok: false, error: "Enter valid finite numbers." };
  }
  const factor = new Decimal(1).minus(new Decimal(percent).div(100));
  const result = new Decimal(originalValue).times(factor);
  const delta = new Decimal(originalValue).minus(result);
  return {
    ok: true,
    data: {
      value: result.toNumber(),
      formatted: normalizePlainDecimal(result),
      deltaFormatted: normalizePlainDecimal(delta),
    },
  };
}

export function calculatePercentDifference(
  firstValue: number,
  secondValue: number
): CalcOutcome<{ value: number; formatted: string }> {
  if (!validateFinite([firstValue, secondValue])) {
    return { ok: false, error: "Enter valid finite numbers." };
  }
  if (firstValue < 0 || secondValue < 0) {
    return { ok: false, error: "Percentage difference requires non-negative quantities." };
  }
  if (firstValue === 0 && secondValue === 0) {
    return {
      ok: false,
      error: "Percentage difference is undefined when both values are zero.",
    };
  }
  const absDiff = new Decimal(firstValue).minus(secondValue).abs();
  const avg = new Decimal(firstValue).plus(secondValue).div(2);
  const result = absDiff.div(avg).times(100);
  return {
    ok: true,
    data: { value: result.toNumber(), formatted: normalizePlainDecimal(result) },
  };
}

export function calculateReversePercentChange(
  finalValue: number,
  signedChangePercent: number
): CalcOutcome<{ value: number; formatted: string }> {
  if (!validateFinite([finalValue, signedChangePercent])) {
    return { ok: false, error: "Enter valid finite numbers." };
  }
  const denominator = new Decimal(1).plus(new Decimal(signedChangePercent).div(100));
  if (denominator.isZero()) {
    return {
      ok: false,
      error: "A -100% change results in zero, so the original value cannot be uniquely recovered.",
    };
  }
  const result = new Decimal(finalValue).div(denominator);
  return {
    ok: true,
    data: { value: result.toNumber(), formatted: normalizePlainDecimal(result) },
  };
}

export function calculatePercentagePoints(
  originalPercent: number,
  newPercent: number
): CalcOutcome<{
  pointsChange: number;
  pointsFormatted: string;
  relativeChangePercent: number | null;
  relativeFormatted: string | null;
}> {
  if (!validateFinite([originalPercent, newPercent])) {
    return { ok: false, error: "Enter valid finite numbers." };
  }
  const points = new Decimal(newPercent).minus(originalPercent);
  const relative = originalPercent !== 0 ? points.div(Math.abs(originalPercent)).times(100) : null;
  return {
    ok: true,
    data: {
      pointsChange: points.toNumber(),
      pointsFormatted: normalizePlainDecimal(points),
      relativeChangePercent: relative ? relative.toNumber() : null,
      relativeFormatted: relative ? normalizePlainDecimal(relative) : null,
    },
  };
}
