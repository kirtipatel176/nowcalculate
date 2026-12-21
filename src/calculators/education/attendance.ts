import Decimal from "decimal.js";

export interface AttendanceResult {
  valid: boolean;
  error?: string;
  totalClasses: number;
  classesAttended: number;
  classesMissed: number;
  requiredPercent: number;
  currentPercent: number;
  meetsTarget: boolean;
  classesNeeded: number | null;
  classesCanMiss: number;
}

export function calculateAttendance(params: {
  totalClasses: number;
  classesAttended: number;
  requiredPercent: number;
}): AttendanceResult {
  const { totalClasses: total, classesAttended: attended, requiredPercent: required } = params;
  if (
    !Number.isSafeInteger(total) ||
    !Number.isSafeInteger(attended) ||
    total < 0 ||
    attended < 0 ||
    !Number.isFinite(required) ||
    required < 1 ||
    required > 100
  ) {
    return {
      valid: false,
      error: "Enter whole, non-negative class counts and a target percentage between 1% and 100%.",
      totalClasses: total,
      classesAttended: attended,
      classesMissed: 0,
      requiredPercent: required,
      currentPercent: 0,
      meetsTarget: false,
      classesNeeded: null,
      classesCanMiss: 0,
    };
  }

  if (attended > total) {
    return {
      valid: false,
      error: "Classes attended cannot exceed total classes held.",
      totalClasses: total,
      classesAttended: attended,
      classesMissed: 0,
      requiredPercent: required,
      currentPercent: 0,
      meetsTarget: false,
      classesNeeded: null,
      classesCanMiss: 0,
    };
  }

  const classesMissed = total - attended;
  const currentPercent = total > 0 ? (attended / total) * 100 : 0;
  // Compare before rounding. For example, 4/5 at 80% must allow exactly zero misses.
  const gap = new Decimal(required).times(total).minus(new Decimal(attended).times(100));
  const meetsTarget = total > 0 && gap.lte(0);
  let classesNeeded: number | null = 0;
  let classesCanMiss = 0;

  if (total === 0) {
    classesNeeded = 1;
  } else if (meetsTarget) {
    classesCanMiss = gap.abs().div(required).floor().toNumber();
  } else {
    classesNeeded =
      required === 100 ? null : gap.div(new Decimal(100).minus(required)).ceil().toNumber();
  }

  return {
    valid: true,
    totalClasses: total,
    classesAttended: attended,
    classesMissed,
    requiredPercent: required,
    currentPercent,
    meetsTarget,
    classesNeeded,
    classesCanMiss,
  };
}
