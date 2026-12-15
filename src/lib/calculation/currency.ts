export type CurrencyCode =
  "USD" | "INR" | "EUR" | "GBP" | "JPY" | "KWD" | "AED" | "CAD" | "AUD" | "SGD";

export interface CurrencySpec {
  code: CurrencyCode;
  symbol: string;
  name: string;
  minorUnits: number;
  locale: string;
}

export const CURRENCY_SPECS: Record<CurrencyCode, CurrencySpec> = {
  USD: { code: "USD", symbol: "$", name: "US Dollar", minorUnits: 2, locale: "en-US" },
  INR: { code: "INR", symbol: "₹", name: "Indian Rupee", minorUnits: 2, locale: "en-IN" },
  EUR: { code: "EUR", symbol: "€", name: "Euro", minorUnits: 2, locale: "en-IE" },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", minorUnits: 2, locale: "en-GB" },
  JPY: { code: "JPY", symbol: "¥", name: "Japanese Yen", minorUnits: 0, locale: "ja-JP" },
  KWD: { code: "KWD", symbol: "KD", name: "Kuwaiti Dinar", minorUnits: 3, locale: "en-KW" },
  AED: { code: "AED", symbol: "AED", name: "UAE Dirham", minorUnits: 2, locale: "en-AE" },
  CAD: { code: "CAD", symbol: "C$", name: "Canadian Dollar", minorUnits: 2, locale: "en-CA" },
  AUD: { code: "AUD", symbol: "A$", name: "Australian Dollar", minorUnits: 2, locale: "en-AU" },
  SGD: { code: "SGD", symbol: "S$", name: "Singapore Dollar", minorUnits: 2, locale: "en-SG" },
};

export const CURRENCY_OPTIONS = Object.values(CURRENCY_SPECS).map((spec) => ({
  value: spec.code,
  label: `${spec.code} (${spec.symbol})`,
}));

export function getCurrencySpec(code: CurrencyCode = "USD"): CurrencySpec {
  return CURRENCY_SPECS[code];
}

export function formatCurrencyAmount(amount: number, currencyCode: CurrencyCode = "USD"): string {
  const spec = getCurrencySpec(currencyCode);
  if (!Number.isFinite(amount)) {
    return "—";
  }
  const safe = Object.is(amount, -0) ? 0 : amount;
  const formattedNum = new Intl.NumberFormat(spec.locale, {
    minimumFractionDigits: spec.minorUnits,
    maximumFractionDigits: spec.minorUnits,
  }).format(safe);
  return `${spec.symbol}${formattedNum}`;
}

export function formatCurrencyCompact(amount: number, currencyCode: CurrencyCode = "USD"): string {
  const spec = getCurrencySpec(currencyCode);
  if (!Number.isFinite(amount)) {
    return "—";
  }
  const safe = Object.is(amount, -0) ? 0 : amount;
  if (currencyCode === "INR" && Math.abs(safe) >= 10000000) {
    const cr = safe / 10000000;
    const crStr = Number.isInteger(cr) ? String(cr) : cr.toFixed(1);
    return `${spec.symbol}${crStr} Cr`;
  }
  const formattedNum = new Intl.NumberFormat(spec.locale, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(safe);
  return `${spec.symbol}${formattedNum}`;
}

export function formatCurrencyWhole(amount: number, currencyCode: CurrencyCode = "USD"): string {
  const spec = getCurrencySpec(currencyCode);
  if (!Number.isFinite(amount)) {
    return "—";
  }
  const safe = Object.is(amount, -0) ? 0 : amount;
  const formattedNum = new Intl.NumberFormat(spec.locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
  return `${spec.symbol}${formattedNum}`;
}

export function formatEditableNumber(rawValue: string, locale: string): string {
  const cleaned = rawValue.replaceAll(",", "").trim();
  if (!cleaned || cleaned === "-" || cleaned === "." || cleaned === "-.") {
    return rawValue;
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    return rawValue;
  }
  const dotIdx = cleaned.indexOf(".");
  const decimalDigits = dotIdx >= 0 ? Math.min(cleaned.length - dotIdx - 1, 6) : 0;
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimalDigits,
    maximumFractionDigits: decimalDigits,
  }).format(num);
}
