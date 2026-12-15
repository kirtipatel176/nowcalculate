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
  const total = Math.floor(Number.isFinite(params.totalClasses) ? params.totalClasses : 0);
  const attended = Math.floor(Number.isFinite(params.classesAttended) ? params.classesAttended : 0);
  const required = Number.isFinite(params.requiredPercent) ? params.requiredPercent : 75;

  if (total < 0 || attended < 0 || required <= 0 || required > 100) {
    return {
      valid: false,
      error: "Enter non-negative class counts and a target percentage between 1% and 100%.",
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
  const r = required / 100;
  const meetsTarget = total > 0 ? currentPercent >= required : false;

  let classesNeeded: number | null = 0;
  let classesCanMiss = 0;

  if (total === 0) {
    classesNeeded = r > 0 ? 1 : 0;
    classesCanMiss = 0;
  } else if (!meetsTarget) {
    if (r >= 1) {
      classesNeeded = null; // Impossible to reach 100% after missing at least one class
    } else {
      classesNeeded = Math.max(0, Math.ceil((r * total - attended) / (1 - r)));
    }
    classesCanMiss = 0;
  } else {
    classesNeeded = 0;
    classesCanMiss = Math.max(0, Math.floor((attended - r * total) / r));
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
