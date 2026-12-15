import { fromRadians, toRadians, type AngleMode } from "./angle-conversion";

export function safeFactorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error("Factorial requires an integer between 0 and 170.");
  }
  let acc = 1;
  for (let i = 2; i <= n; i += 1) {
    acc *= i;
  }
  return acc;
}

export function safePermutations(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 170) {
    throw new Error("Permutations nPr require integers 0 ≤ r ≤ n ≤ 170.");
  }
  let acc = 1;
  for (let i = n - r + 1; i <= n; i += 1) {
    acc *= i;
  }
  if (!Number.isFinite(acc)) {
    throw new Error("Permutation result exceeds finite precision.");
  }
  return acc;
}

export function safeCombinations(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 1000) {
    throw new Error("Combinations nCr require integers 0 ≤ r ≤ n ≤ 1000.");
  }
  const k = Math.min(r, n - r);
  let acc = 1;
  for (let i = 1; i <= k; i += 1) {
    acc = (acc * (n - k + i)) / i;
  }
  if (!Number.isFinite(acc)) {
    throw new Error("Combination result exceeds finite precision.");
  }
  return Math.round(acc);
}

export function evaluateScientificFunction(
  name: string,
  args: readonly number[],
  angleMode: AngleMode
): number {
  if (args.length === 1) {
    const x = args[0];
    switch (name) {
      case "sin":
        return Math.sin(toRadians(x, angleMode));
      case "cos":
        return Math.cos(toRadians(x, angleMode));
      case "tan": {
        const rad = toRadians(x, angleMode);
        if (Math.abs(Math.cos(rad)) < 1e-12) {
          throw new Error("Tangent is undefined at odd multiples of 90°.");
        }
        return Math.tan(rad);
      }
      case "asin":
      case "arcsin":
        if (x < -1 || x > 1) {
          throw new Error("arcsin input must be between -1 and 1.");
        }
        return fromRadians(Math.asin(x), angleMode);
      case "acos":
      case "arccos":
        if (x < -1 || x > 1) {
          throw new Error("arccos input must be between -1 and 1.");
        }
        return fromRadians(Math.acos(x), angleMode);
      case "atan":
      case "arctan":
        return fromRadians(Math.atan(x), angleMode);
      case "sinh":
        return Math.sinh(x);
      case "cosh":
        return Math.cosh(x);
      case "tanh":
        return Math.tanh(x);
      case "asinh":
        return Math.asinh(x);
      case "acosh":
        if (x < 1) {
          throw new Error("acosh input must be at least 1.");
        }
        return Math.acosh(x);
      case "atanh":
        if (x <= -1 || x >= 1) {
          throw new Error("atanh input must satisfy -1 < x < 1.");
        }
        return Math.atanh(x);
      case "sqrt":
        if (x < 0) {
          throw new Error("Square root of a negative number is not real.");
        }
        return Math.sqrt(x);
      case "cbrt":
        return Math.cbrt(x);
      case "abs":
        return Math.abs(x);
      case "exp":
        return Math.exp(x);
      case "pow10":
        return Math.pow(10, x);
      case "fact":
        return safeFactorial(x);
      case "ln":
        if (x <= 0) {
          throw new Error("Logarithm input must be greater than zero.");
        }
        return Math.log(x);
      case "log":
      case "log10":
        if (x <= 0) {
          throw new Error("Logarithm input must be greater than zero.");
        }
        return Math.log10(x);
      case "log2":
        if (x <= 0) {
          throw new Error("Logarithm input must be greater than zero.");
        }
        return Math.log2(x);
      default:
        throw new Error(`Unknown function "${name}".`);
    }
  }

  if (args.length === 2) {
    const [a, b] = args;
    switch (name) {
      case "log":
      case "logbase":
        if (a <= 0 || b <= 0 || b === 1) {
          throw new Error("Arbitrary logarithm requires value > 0, base > 0, and base ≠ 1.");
        }
        return Math.log(a) / Math.log(b);
      case "root":
      case "nthroot": {
        if (b === 0) {
          throw new Error("Root degree cannot be zero.");
        }
        if (a < 0) {
          if (Number.isInteger(b) && Math.abs(b) % 2 === 1) {
            return -Math.pow(Math.abs(a), 1 / b);
          }
          throw new Error("Even root of a negative number is not real.");
        }
        return Math.pow(a, 1 / b);
      }
      case "npr":
        return safePermutations(a, b);
      case "ncr":
        return safeCombinations(a, b);
      case "mod":
        if (b === 0) {
          throw new Error("Modulo divisor cannot be zero.");
        }
        return a % b;
      default:
        throw new Error(`Unsupported 2-argument function "${name}".`);
    }
  }

  throw new Error(`Invalid argument count for "${name}".`);
}
