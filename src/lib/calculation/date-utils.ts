import { addDays, addMonths, addWeeks, format, isValid, parseISO } from "date-fns";

export type PaymentFrequency =
  "weekly" | "biweekly" | "monthly" | "quarterly" | "semiannual" | "annual";

export function periodsPerYearForFrequency(frequency: PaymentFrequency): number {
  switch (frequency) {
    case "weekly":
      return 52;
    case "biweekly":
      return 26;
    case "monthly":
      return 12;
    case "quarterly":
      return 4;
    case "semiannual":
      return 2;
    case "annual":
      return 1;
  }
}

export function parseStrictIsoDate(isoDate: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate.trim())) {
    return null;
  }
  const parsed = parseISO(isoDate.trim());
  return isValid(parsed) ? parsed : null;
}

export function formatIsoDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function advanceByFrequency(
  baseDate: Date,
  periodOffset: number,
  frequency: PaymentFrequency
): Date {
  switch (frequency) {
    case "weekly":
      return addWeeks(baseDate, periodOffset);
    case "biweekly":
      return addWeeks(baseDate, periodOffset * 2);
    case "monthly":
      return addMonths(baseDate, periodOffset);
    case "quarterly":
      return addMonths(baseDate, periodOffset * 3);
    case "semiannual":
      return addMonths(baseDate, periodOffset * 6);
    case "annual":
      return addMonths(baseDate, periodOffset * 12);
  }
}

export function advanceByCompoundingSteps(
  baseDate: Date,
  stepIndex: number,
  periodsPerYear: number
): Date {
  if (periodsPerYear === 12) return addMonths(baseDate, stepIndex);
  if (periodsPerYear === 4) return addMonths(baseDate, stepIndex * 3);
  if (periodsPerYear === 2) return addMonths(baseDate, stepIndex * 6);
  if (periodsPerYear === 1) return addMonths(baseDate, stepIndex * 12);
  if (periodsPerYear === 52) return addWeeks(baseDate, stepIndex);
  return addDays(baseDate, stepIndex);
}
