import type { AngleMode } from "./angle-conversion";
import { parseAndEvaluateScientific } from "./parser";

export type { AngleMode } from "./angle-conversion";

export type ScientificResult =
  | { ok: true; value: number; formatted: string; fractionFormatted: string | null }
  | { ok: false; error: string };

export function evaluateScientific(
  expression: string,
  angleMode: AngleMode = "deg"
): ScientificResult {
  try {
    const { value, fractionFormatted } = parseAndEvaluateScientific(expression, angleMode);
    return {
      ok: true,
      value,
      formatted: String(value),
      fractionFormatted,
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Invalid mathematical expression.",
    };
  }
}
