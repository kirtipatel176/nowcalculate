export interface FormatNumberOptions {
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  useGrouping?: boolean;
}

/**
 * Formats a numeric value deterministically for calculator outputs.
 * Returns "—" for non-finite values so layouts never display "NaN" or "Infinity".
 */
export function formatCalculatorNumber(
  value: number | string | null | undefined,
  options: FormatNumberOptions = {}
): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const numeric = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(numeric)) {
    return "—";
  }

  const {
    locale = "en-US",
    minimumFractionDigits = 0,
    maximumFractionDigits = 6,
    useGrouping = true,
  } = options;

  return new Intl.NumberFormat(locale, {
    minimumFractionDigits,
    maximumFractionDigits,
    useGrouping,
  }).format(numeric);
}

export function formatNumber(
  value: number | string | null | undefined,
  maximumFractionDigits = 4
): string {
  return formatCalculatorNumber(value, { maximumFractionDigits });
}
