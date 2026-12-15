import { fraction } from "mathjs";
import type { AngleMode } from "./angle-conversion";
import {
  evaluateScientificFunction,
  safeCombinations,
  safeFactorial,
  safePermutations,
} from "./functions";

const MAX_EXPRESSION_LENGTH = 500;
const MAX_NESTING_DEPTH = 32;

type SciToken =
  | { kind: "num"; value: number }
  | { kind: "id"; value: string }
  | { kind: "op"; value: "+" | "-" | "*" | "/" | "^" | "%" | "!" | "P" | "C" | "mod" }
  | { kind: "lparen" }
  | { kind: "rparen" }
  | { kind: "comma" };

function tokenizeScientific(input: string): SciToken[] | null {
  const clean = input
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-")
    .replaceAll("π", "pi")
    .trim();

  if (!clean || clean.length > MAX_EXPRESSION_LENGTH) {
    return null;
  }

  const tokens: SciToken[] = [];
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    if (ch === " " || ch === "\t") {
      i += 1;
      continue;
    }

    if ((ch >= "0" && ch <= "9") || ch === ".") {
      let numStr = "";
      let dotCount = 0;
      while (i < clean.length && ((clean[i] >= "0" && clean[i] <= "9") || clean[i] === ".")) {
        if (clean[i] === ".") {
          dotCount += 1;
          if (dotCount > 1) return null;
        }
        numStr += clean[i];
        i += 1;
      }
      // Support scientific exponent notation like 1.5e-3 or 2e5
      if (
        i < clean.length &&
        (clean[i] === "e" || clean[i] === "E") &&
        i + 1 < clean.length &&
        ((clean[i + 1] >= "0" && clean[i + 1] <= "9") ||
          clean[i + 1] === "+" ||
          clean[i + 1] === "-")
      ) {
        numStr += clean[i];
        i += 1;
        if (clean[i] === "+" || clean[i] === "-") {
          numStr += clean[i];
          i += 1;
        }
        let expDigits = 0;
        while (i < clean.length && clean[i] >= "0" && clean[i] <= "9") {
          numStr += clean[i];
          i += 1;
          expDigits += 1;
        }
        if (expDigits === 0) return null;
      }

      const parsed = Number(numStr);
      if (!Number.isFinite(parsed)) {
        return null;
      }
      tokens.push({ kind: "num", value: parsed });
      continue;
    }

    // Combinatorics infix operators 5P2 / 5C2 when immediately following a number/rparen/!
    if ((ch === "P" || ch === "C") && tokens.length > 0) {
      const prev = tokens[tokens.length - 1];
      if (
        prev.kind === "num" ||
        prev.kind === "rparen" ||
        (prev.kind === "op" && prev.value === "!")
      ) {
        tokens.push({ kind: "op", value: ch });
        i += 1;
        continue;
      }
    }

    if ((ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z")) {
      let id = "";
      while (
        i < clean.length &&
        ((clean[i] >= "a" && clean[i] <= "z") ||
          (clean[i] >= "A" && clean[i] <= "Z") ||
          (clean[i] >= "0" && clean[i] <= "9"))
      ) {
        id += clean[i].toLowerCase();
        i += 1;
      }
      if (id === "mod") {
        tokens.push({ kind: "op", value: "mod" });
      } else {
        tokens.push({ kind: "id", value: id });
      }
      continue;
    }

    if (
      ch === "+" ||
      ch === "-" ||
      ch === "*" ||
      ch === "/" ||
      ch === "^" ||
      ch === "%" ||
      ch === "!"
    ) {
      tokens.push({ kind: "op", value: ch });
      i += 1;
      continue;
    }

    if (ch === "(") {
      tokens.push({ kind: "lparen" });
      i += 1;
      continue;
    }

    if (ch === ")") {
      tokens.push({ kind: "rparen" });
      i += 1;
      continue;
    }

    if (ch === ",") {
      tokens.push({ kind: "comma" });
      i += 1;
      continue;
    }

    return null;
  }

  return tokens;
}

export function formatRationalFraction(value: number): string | null {
  if (!Number.isFinite(value) || Number.isInteger(value) || Math.abs(value) > 1e6) {
    return null;
  }
  try {
    const frac = fraction(value);
    const den = Number(frac.d);
    const num = Number(frac.n) * Number(frac.s);
    if (!Number.isFinite(den) || den <= 1 || den > 1000) {
      return null;
    }
    const approx = num / den;
    if (Math.abs(approx - value) < 1e-11) {
      return `${num}/${den}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function parseAndEvaluateScientific(
  expression: string,
  angleMode: AngleMode
): { value: number; fractionFormatted: string | null } {
  const tokens = tokenizeScientific(expression);
  if (!tokens || tokens.length === 0) {
    throw new Error("Enter a valid mathematical expression.");
  }

  let cursor = 0;
  let depth = 0;

  function peek(): SciToken | undefined {
    return tokens?.[cursor];
  }

  function consume(): SciToken | undefined {
    const tok = tokens?.[cursor];
    cursor += 1;
    return tok;
  }

  function parseExpression(): number {
    let left = parseTerm();
    while (true) {
      const tok = peek();
      if (tok?.kind === "op" && (tok.value === "+" || tok.value === "-")) {
        consume();
        const right = parseTerm();
        left = tok.value === "+" ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseUnary();
    while (true) {
      const tok = peek();
      if (tok?.kind === "op" && (tok.value === "*" || tok.value === "/" || tok.value === "mod")) {
        consume();
        const right = parseUnary();
        if (tok.value === "/") {
          if (right === 0) {
            throw new Error("Cannot divide by zero.");
          }
          left = left / right;
        } else if (tok.value === "mod") {
          if (right === 0) {
            throw new Error("Modulo divisor cannot be zero.");
          }
          left = left % right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  /**
   * Unary sign has lower precedence than exponentiation so:
   *   -2^2 = -(2^2) = -4
   *   (-2)^2 = 4
   */
  function parseUnary(): number {
    const tok = peek();
    if (tok?.kind === "op" && tok.value === "-") {
      consume();
      return -parseUnary();
    }
    if (tok?.kind === "op" && tok.value === "+") {
      consume();
      return parseUnary();
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parseCombinatoric();
    const tok = peek();
    if (tok?.kind === "op" && tok.value === "^") {
      consume();
      const exponent = parseUnary();
      if (Math.abs(exponent) > 1000) {
        throw new Error("Exponent magnitude cannot exceed 1,000.");
      }
      const powered = Math.pow(base, exponent);
      if (!Number.isFinite(powered)) {
        throw new Error("Power result overflows numeric precision.");
      }
      return powered;
    }
    return base;
  }

  function parseCombinatoric(): number {
    let left = parsePostfix();
    while (true) {
      const tok = peek();
      if (tok?.kind === "op" && (tok.value === "P" || tok.value === "C")) {
        consume();
        const right = parsePostfix();
        left = tok.value === "P" ? safePermutations(left, right) : safeCombinations(left, right);
      } else {
        break;
      }
    }
    return left;
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (true) {
      const tok = peek();
      if (tok?.kind === "op" && tok.value === "!") {
        consume();
        val = safeFactorial(val);
      } else if (tok?.kind === "op" && tok.value === "%") {
        consume();
        val = val / 100;
      } else {
        break;
      }
    }
    return val;
  }

  function parsePrimary(): number {
    const tok = consume();
    if (!tok) {
      throw new Error("Unexpected end of expression.");
    }

    if (tok.kind === "num") {
      return tok.value;
    }

    if (tok.kind === "lparen") {
      depth += 1;
      if (depth > MAX_NESTING_DEPTH) {
        throw new Error("Expression parentheses nesting is too deep.");
      }
      const val = parseExpression();
      const closing = consume();
      depth -= 1;
      if (closing?.kind !== "rparen") {
        throw new Error("Missing closing parenthesis.");
      }
      return val;
    }

    if (tok.kind === "id") {
      if (tok.value === "pi") return Math.PI;
      if (tok.value === "e") return Math.E;

      const next = consume();
      if (next?.kind !== "lparen") {
        throw new Error(`Expected '(' after function "${tok.value}".`);
      }

      depth += 1;
      if (depth > MAX_NESTING_DEPTH) {
        throw new Error("Expression parentheses nesting is too deep.");
      }

      const args: number[] = [parseExpression()];
      while (peek()?.kind === "comma") {
        consume();
        args.push(parseExpression());
      }

      const closing = consume();
      depth -= 1;
      if (closing?.kind !== "rparen") {
        throw new Error(`Missing ')' for function "${tok.value}".`);
      }

      return evaluateScientificFunction(tok.value, args, angleMode);
    }

    throw new Error("Invalid expression syntax.");
  }

  const raw = parseExpression();
  if (cursor < tokens.length) {
    throw new Error("Unexpected trailing tokens in expression.");
  }
  if (!Number.isFinite(raw)) {
    throw new Error("Result is undefined or out of range.");
  }
  const clean = Math.abs(raw) < 1e-12 ? 0 : Number(raw.toPrecision(12));
  return {
    value: Object.is(clean, -0) ? 0 : clean,
    fractionFormatted: formatRationalFraction(clean),
  };
}
