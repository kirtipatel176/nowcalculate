export type CalculationErrorCode =
  | "VALIDATION_ERROR"
  | "ZERO_DIVISOR"
  | "NEGATIVE_AMORTIZATION"
  | "NON_CONVERGENT"
  | "DOMAIN_ERROR"
  | "OVERFLOW";

export interface CalculationError {
  code: CalculationErrorCode;
  message: string;
  field?: string;
}

export type EngineResult<T> = { ok: true; data: T } | { ok: false; error: CalculationError };

export function okResult<T>(data: T): EngineResult<T> {
  return { ok: true, data };
}

export function errResult<T>(
  code: CalculationErrorCode,
  message: string,
  field?: string
): EngineResult<T> {
  return { ok: false, error: { code, message, field } };
}
