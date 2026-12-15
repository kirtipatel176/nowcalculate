import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type Feb29Convention = "feb-28" | "mar-1";

export interface ExactDateParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export interface ExactAgeOutput {
  years: number;
  months: number;
  days: number;
  completedMonths: number;
  totalDays: number;
  weeks: number;
  remainingDays: number;
  nextBirthdayIso: string;
  daysUntilNextBirthday: number;
  birthDayOfWeek: string;
  isBirthdayToday: boolean;
}

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }
  return 31;
}

export function parseStrictDateParts(iso: string): ExactDateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) {
    return null;
  }
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    return null;
  }
  return { year, month, day };
}

export function formatIsoDateParts(parts: ExactDateParts): string {
  const y = String(parts.year).padStart(4, "0");
  const m = String(parts.month).padStart(2, "0");
  const d = String(parts.day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function toUtcEpochDays(parts: ExactDateParts): number {
  return Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / 86_400_000);
}

export function fromUtcEpochDays(epochDays: number): ExactDateParts {
  const d = new Date(epochDays * 86_400_000);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

export function getDayOfWeekName(parts: ExactDateParts): string {
  const weekday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
  return WEEKDAY_NAMES[weekday];
}

export function compareDateParts(a: ExactDateParts, b: ExactDateParts): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

function getBirthdayInYear(
  birth: ExactDateParts,
  targetYear: number,
  feb29Convention: Feb29Convention
): ExactDateParts {
  if (birth.month === 2 && birth.day === 29 && !isLeapYear(targetYear)) {
    return feb29Convention === "mar-1"
      ? { year: targetYear, month: 3, day: 1 }
      : { year: targetYear, month: 2, day: 28 };
  }
  return { year: targetYear, month: birth.month, day: birth.day };
}

export function computeCalendarDiff(
  start: ExactDateParts,
  end: ExactDateParts
): { years: number; months: number; days: number } {
  let years = end.year - start.year;
  let months = end.month - start.month;
  let days = end.day - start.day;

  if (days < 0) {
    months -= 1;
    const prevMonth = end.month === 1 ? 12 : end.month - 1;
    const prevMonthYear = end.month === 1 ? end.year - 1 : end.year;
    days += daysInMonth(prevMonthYear, prevMonth);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

export function calculateExactAge(
  birthDateIso: string,
  referenceDateIso: string,
  feb29Convention: Feb29Convention = "feb-28"
): CalcOutcome<ExactAgeOutput> {
  const birth = parseStrictDateParts(birthDateIso);
  const reference = parseStrictDateParts(referenceDateIso);

  if (!birth || !reference) {
    return { ok: false, error: "Enter valid Gregorian calendar dates (YYYY-MM-DD)." };
  }
  if (compareDateParts(birth, reference) > 0) {
    return { ok: false, error: "Date of birth cannot be after the target date." };
  }

  const { years, months, days } = computeCalendarDiff(birth, reference);
  const totalDays = toUtcEpochDays(reference) - toUtcEpochDays(birth);
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;

  let nextBirthday = getBirthdayInYear(birth, reference.year, feb29Convention);
  const diffCurrentYear = toUtcEpochDays(nextBirthday) - toUtcEpochDays(reference);
  const isBirthdayToday = diffCurrentYear === 0;

  if (diffCurrentYear < 0) {
    nextBirthday = getBirthdayInYear(birth, reference.year + 1, feb29Convention);
  }

  const daysUntilNextBirthday = isBirthdayToday
    ? 0
    : toUtcEpochDays(nextBirthday) - toUtcEpochDays(reference);

  return {
    ok: true,
    data: {
      years,
      months,
      days,
      completedMonths: years * 12 + months,
      totalDays,
      weeks,
      remainingDays,
      nextBirthdayIso: formatIsoDateParts(nextBirthday),
      daysUntilNextBirthday,
      birthDayOfWeek: getDayOfWeekName(birth),
      isBirthdayToday,
    },
  };
}
