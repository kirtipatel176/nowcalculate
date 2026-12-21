import Decimal from "decimal.js";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type GpaScaleId = "4.0" | "4.3" | "5.0" | "10.0" | "custom";

export type CourseStatus =
  "graded" | "pass-fail" | "withdrawn" | "incomplete" | "repeated" | "transfer";

export const GRADE_POINTS: Record<string, number> = {
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  "C-": 1.7,
  "D+": 1.3,
  D: 1.0,
  F: 0.0,
};

export const SCALE_GRADE_MAPS: Record<
  Exclude<GpaScaleId, "custom" | "10.0">,
  Record<string, number>
> = {
  "4.0": GRADE_POINTS,
  "4.3": {
    "A+": 4.3,
    ...GRADE_POINTS,
  },
  "5.0": {
    "A+": 5.0,
    A: 4.5,
    "A-": 4.2,
    "B+": 3.8,
    B: 3.5,
    "B-": 3.2,
    "C+": 2.8,
    C: 2.5,
    "C-": 2.2,
    "D+": 1.8,
    D: 1.5,
    F: 0.0,
  },
};

export function getScaleMax(scale: GpaScaleId, customMax = 4.0): number {
  if (scale === "4.0") return 4.0;
  if (scale === "4.3") return 4.3;
  if (scale === "5.0") return 5.0;
  if (scale === "10.0") return 10.0;
  return customMax;
}

export interface CourseEntry {
  name?: string;
  grade?: string;
  numericGradePoint?: number;
  credits: number;
  status?: CourseStatus;
  includeInGpa?: boolean;
}

export interface GpaOutput {
  gpa: number;
  totalCredits: number;
  totalAttemptedCredits: number;
  totalQualityPoints: number;
  includedCourseCount: number;
}

export interface CumulativeGpaOutput {
  cumulativeGpa: number;
  totalCredits: number;
  totalQualityPoints: number;
  isApproximate: boolean;
}

export interface TargetGpaOutput {
  requiredFutureGpa: number;
  isAchievable: boolean;
  isAlreadyReached: boolean;
  scaleMax: number;
}

export function calculateGpa(
  courses: readonly CourseEntry[],
  options?: { scale?: GpaScaleId; scaleMax?: number }
): CalcOutcome<GpaOutput> {
  if (courses.length === 0) {
    return { ok: false, error: "Add at least one course." };
  }

  const scale = options?.scale ?? "4.0";
  const scaleMax = getScaleMax(scale, options?.scaleMax ?? 4.0);
  if (!Number.isFinite(scaleMax) || scaleMax <= 0) {
    return { ok: false, error: "Grading scale maximum must be greater than zero." };
  }

  let totalCredits = new Decimal(0);
  let totalAttemptedCredits = new Decimal(0);
  let totalPoints = new Decimal(0);
  let includedCourseCount = 0;

  for (const course of courses) {
    if (!Number.isFinite(course.credits) || course.credits <= 0) {
      return { ok: false, error: "Course credits must be greater than zero." };
    }
    totalAttemptedCredits = totalAttemptedCredits.plus(course.credits);

    const status = course.status ?? "graded";
    const defaultInclude = status === "graded" || status === "repeated";
    const include = course.includeInGpa ?? defaultInclude;

    if (!include) {
      continue;
    }

    let pointValue: number | undefined;
    if (course.numericGradePoint !== undefined) {
      if (
        !Number.isFinite(course.numericGradePoint) ||
        course.numericGradePoint < 0 ||
        course.numericGradePoint > scaleMax
      ) {
        return {
          ok: false,
          error: `Grade point must be between 0 and ${scaleMax}.`,
        };
      }
      pointValue = course.numericGradePoint;
    } else if (course.grade !== undefined) {
      if (scale === "10.0" || scale === "custom") {
        const parsed = Number(course.grade);
        if (!Number.isFinite(parsed) || parsed < 0 || parsed > scaleMax) {
          return { ok: false, error: `Grade point must be between 0 and ${scaleMax}.` };
        }
        pointValue = parsed;
      } else {
        pointValue = SCALE_GRADE_MAPS[scale][course.grade];
        if (pointValue === undefined) {
          return { ok: false, error: `Unsupported grade "${course.grade}".` };
        }
      }
    } else {
      return { ok: false, error: "Enter a grade or numeric grade point for each included course." };
    }

    includedCourseCount += 1;
    totalCredits = totalCredits.plus(course.credits);
    totalPoints = totalPoints.plus(new Decimal(pointValue).times(course.credits));
  }

  if (totalCredits.lte(0) || includedCourseCount === 0) {
    return {
      ok: false,
      error: "At least one GPA-eligible course with positive credits is required.",
    };
  }

  return {
    ok: true,
    data: {
      gpa: totalPoints.div(totalCredits).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
      totalCredits: totalCredits.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
      totalAttemptedCredits: totalAttemptedCredits
        .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
        .toNumber(),
      totalQualityPoints: totalPoints.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
      includedCourseCount,
    },
  };
}

export function calculateCumulativeGpa(input: {
  previousCredits: number;
  previousGpa?: number;
  previousQualityPoints?: number;
  currentCredits: number;
  currentQualityPoints?: number;
  currentGpa?: number;
  scaleMax?: number;
}): CalcOutcome<CumulativeGpaOutput> {
  const scaleMax = input.scaleMax ?? 4.0;
  if (
    !Number.isFinite(input.previousCredits) ||
    !Number.isFinite(input.currentCredits) ||
    input.previousCredits < 0 ||
    input.currentCredits < 0
  ) {
    return { ok: false, error: "Credits must be non-negative numbers." };
  }

  const totalCredits = new Decimal(input.previousCredits).plus(input.currentCredits);
  if (totalCredits.lte(0)) {
    return { ok: false, error: "Total GPA-eligible credits must be greater than zero." };
  }

  let prevPoints: Decimal;
  let isApproximate = false;
  if (input.previousQualityPoints !== undefined) {
    if (!Number.isFinite(input.previousQualityPoints) || input.previousQualityPoints < 0) {
      return { ok: false, error: "Previous quality points must be non-negative." };
    }
    prevPoints = new Decimal(input.previousQualityPoints);
  } else if (input.previousGpa !== undefined) {
    if (
      !Number.isFinite(input.previousGpa) ||
      input.previousGpa < 0 ||
      input.previousGpa > scaleMax
    ) {
      return { ok: false, error: `Previous GPA must be between 0 and ${scaleMax}.` };
    }
    prevPoints = new Decimal(input.previousGpa).times(input.previousCredits);
    isApproximate = input.previousCredits > 0;
  } else {
    return { ok: false, error: "Enter previous GPA or previous quality points." };
  }

  let currPoints: Decimal;
  if (input.currentQualityPoints !== undefined) {
    currPoints = new Decimal(input.currentQualityPoints);
  } else if (input.currentGpa !== undefined) {
    if (!Number.isFinite(input.currentGpa) || input.currentGpa < 0 || input.currentGpa > scaleMax) {
      return { ok: false, error: `Current GPA must be between 0 and ${scaleMax}.` };
    }
    currPoints = new Decimal(input.currentGpa).times(input.currentCredits);
  } else {
    return { ok: false, error: "Enter current semester GPA or courses." };
  }

  const totalQualityPoints = prevPoints.plus(currPoints);
  const cumulativeGpa = totalQualityPoints.div(totalCredits);

  return {
    ok: true,
    data: {
      cumulativeGpa: cumulativeGpa.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
      totalCredits: totalCredits.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
      totalQualityPoints: totalQualityPoints.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
      isApproximate,
    },
  };
}

export function calculateTargetGpa(input: {
  currentGpa: number;
  completedCredits: number;
  futureCredits: number;
  targetGpa: number;
  scaleMax?: number;
}): CalcOutcome<TargetGpaOutput> {
  const scaleMax = input.scaleMax ?? 4.0;
  if (
    !Number.isFinite(input.currentGpa) ||
    !Number.isFinite(input.completedCredits) ||
    !Number.isFinite(input.futureCredits) ||
    !Number.isFinite(input.targetGpa)
  ) {
    return { ok: false, error: "Enter valid numeric values." };
  }
  if (input.completedCredits < 0 || input.futureCredits <= 0) {
    return {
      ok: false,
      error: "Completed credits must be non-negative and future credits must be greater than zero.",
    };
  }
  if (
    input.currentGpa < 0 ||
    input.currentGpa > scaleMax ||
    input.targetGpa < 0 ||
    input.targetGpa > scaleMax
  ) {
    return { ok: false, error: `GPA values must be between 0 and ${scaleMax}.` };
  }

  const totalCredits = new Decimal(input.completedCredits).plus(input.futureCredits);
  const targetPoints = new Decimal(input.targetGpa).times(totalCredits);
  const currentPoints = new Decimal(input.currentGpa).times(input.completedCredits);
  const required = targetPoints.minus(currentPoints).div(input.futureCredits);

  const rounded = required.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber();
  const isAlreadyReached = required.lte(0);
  const isAchievable = required.lte(scaleMax);

  return {
    ok: true,
    data: {
      requiredFutureGpa: rounded,
      isAchievable,
      isAlreadyReached,
      scaleMax,
    },
  };
}

export interface SemesterEntry {
  name?: string;
  sgpa: number;
  credits: number;
}

export function calculateSemesterCgpa(
  semesters: readonly SemesterEntry[],
  options?: {
    scaleMax?: number;
    previousCgpa?: number;
    previousCredits?: number;
  }
): CalcOutcome<{
  cgpa: number;
  totalCredits: number;
  totalQualityPoints: number;
  semesterCount: number;
}> {
  if (semesters.length === 0) {
    return { ok: false, error: "Add at least one semester." };
  }
  const scaleMax = options?.scaleMax ?? 10.0;
  if (!Number.isFinite(scaleMax) || scaleMax <= 0) {
    return { ok: false, error: "Grade scale maximum must be greater than zero." };
  }

  let totalCredits = new Decimal(0);
  let totalPoints = new Decimal(0);

  if (options?.previousCredits !== undefined || options?.previousCgpa !== undefined) {
    const prevG = options.previousCgpa;
    if (prevG === undefined || options.previousCredits === undefined) {
      return { ok: false, error: "Enter both prior CGPA and prior credits, or leave both empty." };
    }
    if (!Number.isFinite(options.previousCredits) || options.previousCredits <= 0) {
      return { ok: false, error: "Prior credits must be greater than zero." };
    }
    if (!Number.isFinite(prevG) || prevG < 0 || prevG > scaleMax) {
      return { ok: false, error: `Previous CGPA must be between 0 and ${scaleMax}.` };
    }
    totalCredits = totalCredits.plus(options.previousCredits);
    totalPoints = totalPoints.plus(new Decimal(prevG).times(options.previousCredits));
  }

  for (const sem of semesters) {
    if (!Number.isFinite(sem.sgpa) || sem.sgpa < 0 || sem.sgpa > scaleMax) {
      return {
        ok: false,
        error: `${sem.name || "Semester"} SGPA must be between 0 and ${scaleMax}.`,
      };
    }
    if (!Number.isFinite(sem.credits) || sem.credits <= 0) {
      return { ok: false, error: `${sem.name || "Semester"} credits must be greater than zero.` };
    }
    totalCredits = totalCredits.plus(sem.credits);
    totalPoints = totalPoints.plus(new Decimal(sem.sgpa).times(sem.credits));
  }

  const cgpa = totalPoints.div(totalCredits);
  return {
    ok: true,
    data: {
      cgpa: cgpa.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
      totalCredits: totalCredits.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
      totalQualityPoints: totalPoints.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber(),
      semesterCount: semesters.length,
    },
  };
}

export type CgpaScheme = "vtu" | "anna";

export function convertCgpaToPercentage(cgpa: number, scheme: CgpaScheme): CalcOutcome<number> {
  if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
    return { ok: false, error: "Enter a CGPA between 0 and 10." };
  }
  if (scheme === "vtu" && cgpa < 0.75) {
    return { ok: false, error: "This CGPA falls below the range of the VTU formula." };
  }
  const offset = scheme === "vtu" ? 0.75 : 0;
  return {
    ok: true,
    data: new Decimal(cgpa).minus(offset).times(10).toDecimalPlaces(2).toNumber(),
  };
}
