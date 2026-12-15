import {
  compareDateParts,
  computeCalendarDiff,
  daysInMonth,
  formatIsoDateParts,
  fromUtcEpochDays,
  getDayOfWeekName,
  parseStrictDateParts,
  toUtcEpochDays,
  type ExactDateParts,
} from "@/calculators/date-and-time/age";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export interface DateDiffOutput {
  totalDays: number;
  elapsedDays: number;
  inclusiveDays: number;
  weeks: number;
  remainingDays: number;
  calendarYears: number;
  calendarMonths: number;
  calendarDays: number;
  isNegative: boolean;
  businessDays: number;
}

export interface DateOffsetOutput {
  resultDateIso: string;
  dayOfWeek: string;
}

export interface BusinessDaysOutput {
  totalCalendarDays: number;
  workingDays: number;
  weekendDaysCount: number;
  excludedHolidaysCount: number;
}

export function calculateDateDifference(
  startDateIso: string,
  endDateIso: string,
  includeEndDate = false
): CalcOutcome<DateDiffOutput> {
  const start = parseStrictDateParts(startDateIso);
  const end = parseStrictDateParts(endDateIso);

  if (!start || !end) {
    return { ok: false, error: "Enter valid start and end dates." };
  }

  const isNegative = compareDateParts(start, end) > 0;
  const earlier = isNegative ? end : start;
  const later = isNegative ? start : end;

  const elapsedDays = toUtcEpochDays(later) - toUtcEpochDays(earlier);
  const inclusiveDays = elapsedDays + 1;
  const totalDays = includeEndDate ? inclusiveDays : elapsedDays;
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;

  const cal = computeCalendarDiff(earlier, later);

  // Default Mon-Fri business days for backward compatibility
  const defaultBiz = calculateBusinessDays({
    startDateIso,
    endDateIso,
    weekendDays: [0, 6],
    holidays: [],
    includeStartDate: true,
    includeEndDate,
  });

  return {
    ok: true,
    data: {
      totalDays,
      elapsedDays,
      inclusiveDays,
      weeks,
      remainingDays,
      calendarYears: cal.years,
      calendarMonths: cal.months,
      calendarDays: cal.days,
      isNegative,
      businessDays: defaultBiz.ok ? defaultBiz.data.workingDays : 0,
    },
  };
}

/**
 * Adds or subtracts years, months, weeks, and days in strict calendar order:
 * 1. Years, then 2. Months (clamped to target month length), then 3. Weeks + Days.
 */
export function calculateDateOffset(input: {
  startDateIso: string;
  years?: number;
  months?: number;
  weeks?: number;
  days?: number;
  direction: "add" | "subtract";
}): CalcOutcome<DateOffsetOutput> {
  const start = parseStrictDateParts(input.startDateIso);
  if (!start) {
    return { ok: false, error: "Enter a valid starting date." };
  }

  const years = input.years ?? 0;
  const months = input.months ?? 0;
  const weeks = input.weeks ?? 0;
  const days = input.days ?? 0;

  if (
    !Number.isInteger(years) ||
    !Number.isInteger(months) ||
    !Number.isInteger(weeks) ||
    !Number.isInteger(days) ||
    years < 0 ||
    months < 0 ||
    weeks < 0 ||
    days < 0
  ) {
    return { ok: false, error: "Years, months, weeks, and days must be non-negative integers." };
  }

  const sign = input.direction === "add" ? 1 : -1;
  const totalMonths = start.year * 12 + (start.month - 1) + sign * (years * 12 + months);
  if (totalMonths < 0) {
    return { ok: false, error: "Resulting date is out of supported calendar range." };
  }

  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  const clampedDay = Math.min(start.day, daysInMonth(targetYear, targetMonth));

  const intermediate: ExactDateParts = {
    year: targetYear,
    month: targetMonth,
    day: clampedDay,
  };

  const finalEpochDays = toUtcEpochDays(intermediate) + sign * (weeks * 7 + days);
  const result = fromUtcEpochDays(finalEpochDays);

  return {
    ok: true,
    data: {
      resultDateIso: formatIsoDateParts(result),
      dayOfWeek: getDayOfWeekName(result),
    },
  };
}

export function calculateBusinessDays(input: {
  startDateIso: string;
  endDateIso: string;
  weekendDays?: readonly number[]; // 0=Sun .. 6=Sat
  holidays?: readonly string[];
  includeStartDate?: boolean;
  includeEndDate?: boolean;
}): CalcOutcome<BusinessDaysOutput> {
  const start = parseStrictDateParts(input.startDateIso);
  const end = parseStrictDateParts(input.endDateIso);

  if (!start || !end) {
    return { ok: false, error: "Enter valid start and end dates." };
  }

  const weekendSet = new Set<number>(input.weekendDays ?? [0, 6]);
  if (weekendSet.size >= 7) {
    return { ok: false, error: "At least one day of the week must be a working day." };
  }

  const holidayEpochSet = new Set<number>();
  for (const h of input.holidays ?? []) {
    const trimmed = h.trim();
    if (!trimmed) continue;
    const parsed = parseStrictDateParts(trimmed);
    if (!parsed) {
      return { ok: false, error: `Invalid holiday date: "${trimmed}".` };
    }
    holidayEpochSet.add(toUtcEpochDays(parsed));
  }

  const startEpoch = toUtcEpochDays(start);
  const endEpoch = toUtcEpochDays(end);
  const earlierEpoch = Math.min(startEpoch, endEpoch);
  const laterEpoch = Math.max(startEpoch, endEpoch);

  const includeStart = input.includeStartDate ?? true;
  const includeEnd = input.includeEndDate ?? true;

  const firstDay = includeStart ? earlierEpoch : earlierEpoch + 1;
  const lastDay = includeEnd ? laterEpoch : laterEpoch - 1;

  if (firstDay > lastDay) {
    return {
      ok: true,
      data: {
        totalCalendarDays: 0,
        workingDays: 0,
        weekendDaysCount: 0,
        excludedHolidaysCount: 0,
      },
    };
  }

  let totalCalendarDays = 0;
  let workingDays = 0;
  let weekendDaysCount = 0;
  let excludedHolidaysCount = 0;

  for (let d = firstDay; d <= lastDay; d += 1) {
    totalCalendarDays += 1;
    const weekday = new Date(d * 86_400_000).getUTCDay();
    if (weekendSet.has(weekday)) {
      weekendDaysCount += 1;
    } else if (holidayEpochSet.has(d)) {
      excludedHolidaysCount += 1;
    } else {
      workingDays += 1;
    }
  }

  return {
    ok: true,
    data: {
      totalCalendarDays,
      workingDays,
      weekendDaysCount,
      excludedHolidaysCount,
    },
  };
}

export function calculateWorkingDaysOffset(input: {
  startDateIso: string;
  workingDaysCount: number;
  direction: "add" | "subtract";
  weekendDays?: readonly number[];
  holidays?: readonly string[];
  includeStartDate?: boolean;
}): CalcOutcome<DateOffsetOutput> {
  const start = parseStrictDateParts(input.startDateIso);
  if (!start) {
    return { ok: false, error: "Enter a valid starting date." };
  }
  if (!Number.isInteger(input.workingDaysCount) || input.workingDaysCount < 0) {
    return { ok: false, error: "Working days must be a non-negative integer." };
  }

  const weekendSet = new Set<number>(input.weekendDays ?? [0, 6]);
  if (weekendSet.size >= 7) {
    return { ok: false, error: "At least one day of the week must be a working day." };
  }

  const holidayEpochSet = new Set<number>();
  for (const h of input.holidays ?? []) {
    const trimmed = h.trim();
    if (!trimmed) continue;
    const parsed = parseStrictDateParts(trimmed);
    if (!parsed) {
      return { ok: false, error: `Invalid holiday date: "${trimmed}".` };
    }
    holidayEpochSet.add(toUtcEpochDays(parsed));
  }

  const isWorkday = (epochDay: number) => {
    const weekday = new Date(epochDay * 86_400_000).getUTCDay();
    return !weekendSet.has(weekday) && !holidayEpochSet.has(epochDay);
  };

  let cursor = toUtcEpochDays(start);
  let remaining = input.workingDaysCount;
  const step = input.direction === "add" ? 1 : -1;

  if (remaining === 0) {
    const res = fromUtcEpochDays(cursor);
    return {
      ok: true,
      data: { resultDateIso: formatIsoDateParts(res), dayOfWeek: getDayOfWeekName(res) },
    };
  }

  if (input.includeStartDate && isWorkday(cursor)) {
    remaining -= 1;
  }

  let guard = 0;
  while (remaining > 0 && guard < 100_000) {
    cursor += step;
    if (isWorkday(cursor)) {
      remaining -= 1;
    }
    guard += 1;
  }

  const res = fromUtcEpochDays(cursor);
  return {
    ok: true,
    data: {
      resultDateIso: formatIsoDateParts(res),
      dayOfWeek: getDayOfWeekName(res),
    },
  };
}
