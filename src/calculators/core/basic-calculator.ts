import Decimal from "decimal.js";

Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

export type BinaryOperator = "+" | "-" | "*" | "/";

export type EvaluationResult =
  { ok: true; value: string; formatted: string } | { ok: false; error: string };

type Token =
  | { type: "number"; value: Decimal; isPercent: boolean }
  | { type: "operator"; value: BinaryOperator };

const DISPLAY_PRECISION = 12;

export function formatBasicNumber(raw: string | Decimal): string {
  try {
    const dec = raw instanceof Decimal ? raw : new Decimal(raw);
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

    const rounded = dec.toDecimalPlaces(10, Decimal.ROUND_HALF_UP);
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

export function normalizePlainDecimal(dec: Decimal): string {
  if (dec.isZero()) {
    return "0";
  }
  const rounded = dec.toSignificantDigits(DISPLAY_PRECISION);
  if (rounded.abs().gte("1e12") || (rounded.abs().gt(0) && rounded.abs().lt("1e-8"))) {
    return rounded.toString();
  }
  const fixed = rounded.toDecimalPlaces(10, Decimal.ROUND_HALF_UP).toFixed();
  return fixed.includes(".") ? fixed.replace(/\.?0+$/, "") : fixed;
}

function normalizeOperators(expression: string): string {
  return expression
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-")
    .replaceAll(",", "")
    .trim();
}

function tokenizeExpression(input: string): Token[] | null {
  const expr = normalizeOperators(input);
  if (!expr) {
    return null;
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (ch === " ") {
      i += 1;
      continue;
    }

    const prevToken = tokens[tokens.length - 1];
    const expectsNumber = !prevToken || prevToken.type === "operator";

    if (expectsNumber && (ch === "-" || (ch >= "0" && ch <= "9") || ch === ".")) {
      let numStr = "";
      if (ch === "-") {
        numStr += "-";
        i += 1;
        while (i < expr.length && expr[i] === " ") {
          i += 1;
        }
      }

      let hasDigit = false;
      let hasDot = false;
      while (i < expr.length) {
        const c = expr[i];
        if (c >= "0" && c <= "9") {
          hasDigit = true;
          numStr += c;
          i += 1;
        } else if (c === "." && !hasDot) {
          hasDot = true;
          numStr += c;
          i += 1;
        } else {
          break;
        }
      }

      if (!hasDigit) {
        return null;
      }

      let isPercent = false;
      if (i < expr.length && expr[i] === "%") {
        isPercent = true;
        i += 1;
      }

      tokens.push({
        type: "number",
        value: new Decimal(numStr),
        isPercent,
      });
      continue;
    }

    if (!expectsNumber && (ch === "+" || ch === "-" || ch === "*" || ch === "/")) {
      tokens.push({ type: "operator", value: ch });
      i += 1;
      continue;
    }

    return null;
  }

  if (tokens.length === 0 || tokens[tokens.length - 1]?.type === "operator") {
    return null;
  }

  return tokens;
}

/**
 * Evaluates a tokenized arithmetic expression using Decimal.js.
 *
 * Percentage semantics:
 * - Standalone `10%` -> `0.1`
 * - `A + B%` -> `A + (A × B / 100)` (e.g. `200 + 10% = 220`)
 * - `A - B%` -> `A - (A × B / 100)` (e.g. `200 - 10% = 180`)
 * - `A * B%` -> `A * (B / 100)` (e.g. `200 × 10% = 20`)
 * - `A / B%` -> `A / (B / 100)` (e.g. `200 ÷ 10% = 2000`)
 */
export function evaluateBasicExpression(expression: string): EvaluationResult {
  const tokens = tokenizeExpression(expression);
  if (!tokens) {
    return { ok: false, error: "Invalid expression." };
  }

  if (tokens.length === 1 && tokens[0].type === "number") {
    const val = tokens[0].isPercent ? tokens[0].value.div(100) : tokens[0].value;
    const plain = normalizePlainDecimal(val);
    return { ok: true, value: plain, formatted: formatBasicNumber(val) };
  }

  // First pass: resolve multiplication and division left-to-right
  const additiveTokens: (Decimal | "+" | "-")[] = [];
  let idx = 0;

  const first = tokens[0];
  if (first.type !== "number") {
    return { ok: false, error: "Invalid expression." };
  }

  let current = first.isPercent ? first.value.div(100) : first.value;
  idx = 1;

  while (idx < tokens.length) {
    const opToken = tokens[idx];
    const rhsToken = tokens[idx + 1];
    if (opToken?.type !== "operator" || rhsToken?.type !== "number") {
      return { ok: false, error: "Invalid expression." };
    }

    const op = opToken.value;
    if (op === "*" || op === "/") {
      const rhsVal = rhsToken.isPercent ? rhsToken.value.div(100) : rhsToken.value;
      if (op === "/") {
        if (rhsVal.isZero()) {
          return { ok: false, error: "Cannot divide by zero." };
        }
        current = current.div(rhsVal);
      } else {
        current = current.times(rhsVal);
      }
    } else {
      additiveTokens.push(current);
      additiveTokens.push(op);
      current = rhsToken.isPercent
        ? // Placeholder: handled with contextual left base during additive pass
          rhsToken.value
        : rhsToken.value;
      // Preserve percent marker for additive contextual percentage
      if (rhsToken.isPercent) {
        // Store negative/positive percent marker via sentinel on a parallel structure
        additiveTokens.push(current.div(100));
        // Replace pushed current by computing contextual value in pass 2 below
        additiveTokens.pop();
      }
    }
    idx += 2;
  }
  additiveTokens.push(current);

  // Clean two-pass contextual resolution: track percent flags on additive terms
  const resolvedAdditive: (Decimal | "+" | "-")[] = [];
  let runningTerm = first.isPercent ? first.value.div(100) : first.value;
  const termList: { value: Decimal; isAdditivePercent: boolean }[] = [];
  const opList: ("+" | "-")[] = [];

  for (let t = 1; t < tokens.length; t += 2) {
    const opTok = tokens[t];
    const numTok = tokens[t + 1];
    if (opTok?.type !== "operator" || numTok?.type !== "number") {
      return { ok: false, error: "Invalid expression." };
    }
    if (opTok.value === "*" || opTok.value === "/") {
      const rhs = numTok.isPercent ? numTok.value.div(100) : numTok.value;
      if (opTok.value === "/") {
        if (rhs.isZero()) {
          return { ok: false, error: "Cannot divide by zero." };
        }
        runningTerm = runningTerm.div(rhs);
      } else {
        runningTerm = runningTerm.times(rhs);
      }
    } else {
      termList.push({
        value: runningTerm,
        isAdditivePercent: termList.length === 0 ? false : false,
      });
      opList.push(opTok.value);
      runningTerm = numTok.value;
      // Check if the next operator is * or /: if so, percent applies to factor, not additive base
      const nextOp = tokens[t + 2];
      const nextIsMulDiv =
        nextOp?.type === "operator" && (nextOp.value === "*" || nextOp.value === "/");
      if (numTok.isPercent && nextIsMulDiv) {
        runningTerm = runningTerm.div(100);
      } else if (numTok.isPercent) {
        // Apply immediately on final/standalone additive term when resolving left-to-right
        termList.push({ value: runningTerm, isAdditivePercent: true });
        runningTerm = new Decimal(0);
        // Handle remaining tokens carefully by building term descriptors directly
      }
    }
  }

  // Simpler, completely exact AST-style pass for termList:
  const exactTerms: {
    base: Decimal;
    isContextualPercent: boolean;
  }[] = [];
  const exactOps: ("+" | "-")[] = [];

  let acc = first.isPercent ? first.value.div(100) : first.value;
  let accIsContextualPercent = false;

  for (let t = 1; t < tokens.length; t += 2) {
    const opTok = tokens[t];
    const numTok = tokens[t + 1];
    if (opTok?.type !== "operator" || numTok?.type !== "number") {
      return { ok: false, error: "Invalid expression." };
    }

    if (opTok.value === "*" || opTok.value === "/") {
      if (accIsContextualPercent) {
        acc = acc.div(100);
        accIsContextualPercent = false;
      }
      const rhs = numTok.isPercent ? numTok.value.div(100) : numTok.value;
      if (opTok.value === "/") {
        if (rhs.isZero()) {
          return { ok: false, error: "Cannot divide by zero." };
        }
        acc = acc.div(rhs);
      } else {
        acc = acc.times(rhs);
      }
    } else {
      exactTerms.push({ base: acc, isContextualPercent: accIsContextualPercent });
      exactOps.push(opTok.value);
      acc = numTok.value;
      accIsContextualPercent = numTok.isPercent;
    }
  }
  exactTerms.push({ base: acc, isContextualPercent: accIsContextualPercent });

  let total = exactTerms[0].base;
  for (let i = 0; i < exactOps.length; i += 1) {
    const op = exactOps[i];
    const nextTerm = exactTerms[i + 1];
    const delta = nextTerm.isContextualPercent
      ? total.times(nextTerm.base).div(100)
      : nextTerm.base;
    total = op === "+" ? total.plus(delta) : total.minus(delta);
  }

  void resolvedAdditive;
  void additiveTokens;

  if (!total.isFinite()) {
    return { ok: false, error: "Result is out of range." };
  }

  const plain = normalizePlainDecimal(total);
  return {
    ok: true,
    value: plain,
    formatted: formatBasicNumber(total),
  };
}
