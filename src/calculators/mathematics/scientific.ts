import { evaluateScientific, type AngleMode } from "./scientific/engine";

export type { AngleMode };

export type ScientificResult =
  { ok: true; value: number; formatted: string } | { ok: false; error: string };

/**
 * Restricted safe recursive-descent scientific math evaluator.
 * Never uses eval() or new Function().
 */
export function evaluateScientificExpression(
  expression: string,
  angleMode: AngleMode = "deg"
): ScientificResult {
  const res = evaluateScientific(expression, angleMode);
  if (!res.ok) {
    return res;
  }
  return { ok: true, value: res.value, formatted: res.formatted };
}
