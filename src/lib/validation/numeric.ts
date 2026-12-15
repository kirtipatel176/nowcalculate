export interface NumericValidationOptions {
  required?: boolean;
  min?: number;
  max?: number;
  allowDecimal?: boolean;
  allowNegative?: boolean;
  label?: string;
}

export interface NumericValidationResult {
  valid: boolean;
  value: number | null;
  error: string | null;
}

const NUMERIC_PATTERN = /^-?\d*(\.\d*)?$/;

export function validateNumericInput(
  raw: string,
  options: NumericValidationOptions = {}
): NumericValidationResult {
  const {
    required = false,
    min,
    max,
    allowDecimal = true,
    allowNegative = false,
    label = "Value",
  } = options;

  const trimmed = raw.trim().replaceAll(",", "");

  if (trimmed === "") {
    if (required) {
      return { valid: false, value: null, error: `${label} is required.` };
    }
    return { valid: true, value: null, error: null };
  }

  if (!NUMERIC_PATTERN.test(trimmed) || trimmed === "-" || trimmed === "." || trimmed === "-.") {
    return { valid: false, value: null, error: `${label} must be a valid number.` };
  }

  if (!allowNegative && trimmed.startsWith("-")) {
    return { valid: false, value: null, error: `${label} cannot be negative.` };
  }

  if (!allowDecimal && trimmed.includes(".")) {
    return { valid: false, value: null, error: `${label} must be a whole number.` };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { valid: false, value: null, error: `${label} is out of range.` };
  }

  if (min !== undefined && parsed < min) {
    return { valid: false, value: null, error: `${label} must be at least ${min}.` };
  }

  if (max !== undefined && parsed > max) {
    return { valid: false, value: null, error: `${label} must be at most ${max}.` };
  }

  return { valid: true, value: parsed, error: null };
}
