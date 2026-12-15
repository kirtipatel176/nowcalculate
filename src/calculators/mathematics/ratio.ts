import { decimalStringToFraction, gcdBigInt } from "@/calculators/mathematics/fraction";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type RatioMode = "simplify" | "equivalent" | "solve" | "divide" | "compare";

export interface SimplifyRatioOutput {
  a: string;
  b: string;
  decimalRatio: number;
  steps: string[];
}

export function simplifyRatio(rawA: string, rawB: string): CalcOutcome<SimplifyRatioOutput> {
  const fracA = decimalStringToFraction(rawA);
  const fracB = decimalStringToFraction(rawB);
  if (!fracA.ok || !fracB.ok) {
    return { ok: false, error: "Enter valid numeric values for both sides of the ratio." };
  }
  if (fracB.data.numerator === BigInt(0) && fracA.data.numerator === BigInt(0)) {
    return { ok: false, error: "0:0 ratio is undefined." };
  }
  if (fracB.data.numerator === BigInt(0)) {
    return { ok: false, error: "Second term cannot be zero when expressing A:B." };
  }

  // Cross-multiply to clear denominators: (n1/d1) : (n2/d2) = (n1*d2) : (n2*d1)
  const intA = fracA.data.numerator * fracB.data.denominator;
  const intB = fracB.data.numerator * fracA.data.denominator;
  const divisor = gcdBigInt(intA, intB);
  const redA = intA / divisor;
  const redB = intB / divisor;

  return {
    ok: true,
    data: {
      a: redA.toString(),
      b: redB.toString(),
      decimalRatio: Number(rawA) / Number(rawB),
      steps: [
        `Integer form: ${intA} : ${intB}`,
        `Divide both terms by GCD = ${divisor}: ${redA} : ${redB}`,
      ],
    },
  };
}

export function scaleEquivalentRatio(
  a: number,
  b: number,
  multiplier: number
): CalcOutcome<{ a: number; b: number }> {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(multiplier)) {
    return { ok: false, error: "All ratio values must be finite numbers." };
  }
  if (b === 0 || multiplier === 0) {
    return { ok: false, error: "Denominator and scale factor cannot be zero." };
  }
  return { ok: true, data: { a: a * multiplier, b: b * multiplier } };
}

/**
 * Solves A : B = C : D where exactly one of the four is null.
 */
export function solveProportion(parts: {
  a: number | null;
  b: number | null;
  c: number | null;
  d: number | null;
}): CalcOutcome<{ missingKey: "a" | "b" | "c" | "d"; value: number; step: string }> {
  const missing = (["a", "b", "c", "d"] as const).filter((k) => parts[k] === null);
  if (missing.length !== 1) {
    return { ok: false, error: "Leave exactly one field empty to solve the proportion." };
  }
  const key = missing[0];
  const { a, b, c, d } = parts;

  if (key === "d" && a !== null && b !== null && c !== null) {
    if (a === 0) return { ok: false, error: "Term A cannot be zero when solving for D." };
    const val = (b * c) / a;
    return {
      ok: true,
      data: { missingKey: "d", value: val, step: `D = (${b} × ${c}) / ${a} = ${val}` },
    };
  }
  if (key === "c" && a !== null && b !== null && d !== null) {
    if (b === 0) return { ok: false, error: "Term B cannot be zero when solving for C." };
    const val = (a * d) / b;
    return {
      ok: true,
      data: { missingKey: "c", value: val, step: `C = (${a} × ${d}) / ${b} = ${val}` },
    };
  }
  if (key === "b" && a !== null && c !== null && d !== null) {
    if (c === 0) return { ok: false, error: "Term C cannot be zero when solving for B." };
    const val = (a * d) / c;
    return {
      ok: true,
      data: { missingKey: "b", value: val, step: `B = (${a} × ${d}) / ${c} = ${val}` },
    };
  }
  if (key === "a" && b !== null && c !== null && d !== null) {
    if (d === 0) return { ok: false, error: "Term D cannot be zero when solving for A." };
    const val = (b * c) / d;
    return {
      ok: true,
      data: { missingKey: "a", value: val, step: `A = (${b} × ${c}) / ${d} = ${val}` },
    };
  }
  return { ok: false, error: "Provide valid numbers for the three known terms." };
}

export function divideQuantityInRatio(
  total: number,
  partA: number,
  partB: number
): CalcOutcome<{ shareA: number; shareB: number; percentA: number; percentB: number }> {
  if (!Number.isFinite(total) || !Number.isFinite(partA) || !Number.isFinite(partB)) {
    return { ok: false, error: "All inputs must be finite numbers." };
  }
  if (partA < 0 || partB < 0 || partA + partB <= 0) {
    return { ok: false, error: "Ratio parts must be non-negative and sum above zero." };
  }
  const sum = partA + partB;
  return {
    ok: true,
    data: {
      shareA: (total * partA) / sum,
      shareB: (total * partB) / sum,
      percentA: (partA / sum) * 100,
      percentB: (partB / sum) * 100,
    },
  };
}

export function compareRatios(
  a: number,
  b: number,
  c: number,
  d: number
): CalcOutcome<{ relation: "greater" | "less" | "equal"; leftValue: number; rightValue: number }> {
  if (b === 0 || d === 0) {
    return { ok: false, error: "Ratio denominators cannot be zero." };
  }
  const left = a / b;
  const right = c / d;
  const eps = 1e-12;
  const relation = Math.abs(left - right) <= eps ? "equal" : left > right ? "greater" : "less";
  return { ok: true, data: { relation, leftValue: left, rightValue: right } };
}
