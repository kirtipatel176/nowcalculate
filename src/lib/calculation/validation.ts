export interface StrictNumericOptions {
  label: string;
  required?: boolean;
  min?: number;
  max?: number;
  allowDecimal?: boolean;
  allowNegative?: boolean;
  allowZero?: boolean;
  maxDecimalPlaces?: number;
}

export type StrictNumericParseResult =
  { valid: true; value: number } | { valid: false; value: null; error: string };

/**
 * Strictly validates user numeric input without silently converting invalid strings to 0
 * or silently clamping out-of-range values.
 */
export function parseStrictNumericInput(
  raw: string,
  options: StrictNumericOptions
): StrictNumericParseResult {
  const {
    label,
    required = true,
    min,
    max,
    allowDecimal = true,
    allowNegative = false,
    allowZero = true,
    maxDecimalPlaces,
  } = options;

  const trimmed = raw.trim();
  if (!trimmed) {
    if (required) {
      return { valid: false, value: null, error: `${label} is required.` };
    }
    return { valid: false, value: null, error: `${label} cannot be empty.` };
  }

  // Strip safe thousands grouping commas while rejecting malformed characters or scientific strings like "Infinity"
  const normalized = trimmed.replaceAll(",", "");
  if (!/^-?\d*(\.\d+)?$/.test(normalized) || normalized === "-" || normalized === ".") {
    return { valid: false, value: null, error: `Enter a valid number for ${label}.` };
  }

  if (!allowDecimal && normalized.includes(".")) {
    return { valid: false, value: null, error: `${label} must be a whole number.` };
  }

  if (maxDecimalPlaces !== undefined && normalized.includes(".")) {
    const frac = normalized.split(".")[1] ?? "";
    if (frac.length > maxDecimalPlaces) {
      return {
        valid: false,
        value: null,
        error: `${label} supports up to ${maxDecimalPlaces} decimal places.`,
      };
    }
  }

  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    return { valid: false, value: null, error: `${label} is outside supported numeric range.` };
  }

  if (!allowNegative && num < 0) {
    return { valid: false, value: null, error: `${label} cannot be negative.` };
  }

  if (!allowZero && num === 0) {
    return { valid: false, value: null, error: `${label} must be greater than zero.` };
  }

  if (min !== undefined && num < min) {
    return { valid: false, value: null, error: `${label} must be at least ${min}.` };
  }

  if (max !== undefined && num > max) {
    return { valid: false, value: null, error: `${label} cannot exceed ${max}.` };
  }

  return { valid: true, value: Object.is(num, -0) ? 0 : num };
}
