import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export interface ExactFraction {
  numerator: bigint;
  denominator: bigint;
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < BigInt(0) ? -a : a;
  let y = b < BigInt(0) ? -b : b;
  while (y !== BigInt(0)) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === BigInt(0) ? BigInt(1) : x;
}

export function reduceFraction(numerator: bigint, denominator: bigint): CalcOutcome<ExactFraction> {
  if (denominator === BigInt(0)) {
    return { ok: false, error: "Denominator cannot be zero." };
  }
  if (numerator === BigInt(0)) {
    return { ok: true, data: { numerator: BigInt(0), denominator: BigInt(1) } };
  }
  let num = numerator;
  let den = denominator;
  if (den < BigInt(0)) {
    num = -num;
    den = -den;
  }
  const divisor = gcdBigInt(num, den);
  return {
    ok: true,
    data: {
      numerator: num / divisor,
      denominator: den / divisor,
    },
  };
}

export function parseMixedFractionInput(input: {
  whole?: number;
  numerator: number;
  denominator: number;
}): CalcOutcome<ExactFraction> {
  if (
    !Number.isInteger(input.numerator) ||
    !Number.isInteger(input.denominator) ||
    (input.whole !== undefined && !Number.isInteger(input.whole))
  ) {
    return { ok: false, error: "Fraction components must be integers." };
  }
  if (input.denominator === 0) {
    return { ok: false, error: "Denominator cannot be zero." };
  }
  const whole = BigInt(input.whole ?? 0);
  const num = BigInt(input.numerator);
  const den = BigInt(input.denominator);
  const sign = whole < BigInt(0) ? BigInt(-1) : BigInt(1);
  const absWhole = whole < BigInt(0) ? -whole : whole;
  const combinedNum =
    whole === BigInt(0)
      ? num
      : sign * (absWhole * (den < BigInt(0) ? -den : den) + (num < BigInt(0) ? -num : num));
  const absDen = whole === BigInt(0) ? den : den < BigInt(0) ? -den : den;
  return reduceFraction(combinedNum, absDen);
}

export function decimalStringToFraction(raw: string): CalcOutcome<ExactFraction> {
  const trimmed = raw.trim();
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(trimmed)) {
    return { ok: false, error: "Enter a valid terminating decimal number." };
  }
  const neg = trimmed.startsWith("-");
  const clean = trimmed.replace(/^[-+]/, "");
  const parts = clean.split(".");
  const intPart = parts[0] || "0";
  const fracPart = parts[1] || "";
  if (fracPart.length > 15) {
    return { ok: false, error: "Decimal has too many digits (max 15)." };
  }
  const den = BigInt(10) ** BigInt(fracPart.length);
  const combined = BigInt(intPart + fracPart);
  return reduceFraction(neg ? -combined : combined, den);
}

export type FractionOp = "add" | "subtract" | "multiply" | "divide";

export interface FractionCalcOutput {
  exact: ExactFraction;
  improperText: string;
  mixedText: string;
  decimalValue: number;
  steps: string[];
}

export function formatFractionResult(exact: ExactFraction, steps: string[]): FractionCalcOutput {
  const { numerator: n, denominator: d } = exact;
  const improperText = d === BigInt(1) ? `${n}` : `${n}/${d}`;
  const absN = n < BigInt(0) ? -n : n;
  const whole = absN / d;
  const rem = absN % d;
  let mixedText = improperText;
  if (whole > BigInt(0) && rem > BigInt(0)) {
    mixedText = `${n < BigInt(0) ? "-" : ""}${whole} ${rem}/${d}`;
  } else if (rem === BigInt(0)) {
    mixedText = `${n < BigInt(0) && whole > BigInt(0) ? "-" : ""}${whole}`;
  }

  return {
    exact,
    improperText,
    mixedText,
    decimalValue: Number(n) / Number(d),
    steps,
  };
}

export function calculateFractionBinary(
  a: ExactFraction,
  b: ExactFraction,
  op: FractionOp
): CalcOutcome<FractionCalcOutput> {
  let rawNum: bigint;
  let rawDen: bigint;
  const steps: string[] = [];

  if (op === "add") {
    rawNum = a.numerator * b.denominator + b.numerator * a.denominator;
    rawDen = a.denominator * b.denominator;
    steps.push(
      `(${a.numerator}×${b.denominator} + ${b.numerator}×${a.denominator}) / (${a.denominator}×${b.denominator}) = ${rawNum}/${rawDen}`
    );
  } else if (op === "subtract") {
    rawNum = a.numerator * b.denominator - b.numerator * a.denominator;
    rawDen = a.denominator * b.denominator;
    steps.push(
      `(${a.numerator}×${b.denominator} − ${b.numerator}×${a.denominator}) / (${a.denominator}×${b.denominator}) = ${rawNum}/${rawDen}`
    );
  } else if (op === "multiply") {
    rawNum = a.numerator * b.numerator;
    rawDen = a.denominator * b.denominator;
    steps.push(
      `(${a.numerator}×${b.numerator}) / (${a.denominator}×${b.denominator}) = ${rawNum}/${rawDen}`
    );
  } else {
    if (b.numerator === BigInt(0)) {
      return { ok: false, error: "Cannot divide by zero fraction." };
    }
    rawNum = a.numerator * b.denominator;
    rawDen = a.denominator * b.numerator;
    steps.push(
      `Multiply by reciprocal: (${a.numerator}/${a.denominator}) × (${b.denominator}/${b.numerator}) = ${rawNum}/${rawDen}`
    );
  }

  const reduced = reduceFraction(rawNum, rawDen);
  if (!reduced.ok) return reduced;
  steps.push(
    `Reduced via GCD(${rawNum}, ${rawDen}): ${
      reduced.data.denominator === BigInt(1)
        ? reduced.data.numerator
        : `${reduced.data.numerator}/${reduced.data.denominator}`
    }`
  );
  return { ok: true, data: formatFractionResult(reduced.data, steps) };
}
