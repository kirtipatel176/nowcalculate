import Decimal from "decimal.js";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export interface WeightedAssignment {
  name: string;
  gradePercent: number;
  weight: number;
}

export interface PointsAssignment {
  name: string;
  earned: number;
  maxPoints: number;
}

export function calculateWeightedGrade(
  items: readonly WeightedAssignment[]
): CalcOutcome<{ weightedPercent: number; totalWeight: number; weightedSum: number }> {
  if (items.length === 0) {
    return { ok: false, error: "Add at least one graded item." };
  }
  let totalWeight = new Decimal(0);
  let weightedSum = new Decimal(0);

  for (const item of items) {
    if (!Number.isFinite(item.gradePercent) || item.gradePercent < 0 || item.gradePercent > 200) {
      return { ok: false, error: "Assignment percentages must be between 0 and 200." };
    }
    if (!Number.isFinite(item.weight) || item.weight <= 0) {
      return { ok: false, error: "Assignment weights must be greater than zero." };
    }
    totalWeight = totalWeight.plus(item.weight);
    weightedSum = weightedSum.plus(new Decimal(item.gradePercent).times(item.weight));
  }

  return {
    ok: true,
    data: {
      weightedPercent: weightedSum.div(totalWeight).toNumber(),
      totalWeight: totalWeight.toNumber(),
      weightedSum: weightedSum.toNumber(),
    },
  };
}

export function calculatePointsGrade(
  items: readonly PointsAssignment[]
): CalcOutcome<{ percentage: number; totalEarned: number; totalMax: number }> {
  if (items.length === 0) {
    return { ok: false, error: "Add at least one assignment." };
  }
  let totalEarned = new Decimal(0);
  let totalMax = new Decimal(0);

  for (const item of items) {
    if (!Number.isFinite(item.earned) || item.earned < 0) {
      return { ok: false, error: "Earned points cannot be negative." };
    }
    if (!Number.isFinite(item.maxPoints) || item.maxPoints <= 0) {
      return { ok: false, error: "Maximum points must be greater than zero." };
    }
    totalEarned = totalEarned.plus(item.earned);
    totalMax = totalMax.plus(item.maxPoints);
  }

  return {
    ok: true,
    data: {
      percentage: totalEarned.div(totalMax).times(100).toNumber(),
      totalEarned: totalEarned.toNumber(),
      totalMax: totalMax.toNumber(),
    },
  };
}

export function calculateRequiredFinalGrade(input: {
  currentGradePercent: number;
  targetGradePercent: number;
  finalWeightPercent: number;
}): CalcOutcome<{
  requiredFinalPercent: number;
  isExceeding100: boolean;
  isAlreadyAchieved: boolean;
  courseworkWeightPercent: number;
}> {
  if (
    !Number.isFinite(input.currentGradePercent) ||
    input.currentGradePercent < 0 ||
    input.currentGradePercent > 150
  ) {
    return { ok: false, error: "Current grade must be between 0% and 150%." };
  }
  if (
    !Number.isFinite(input.targetGradePercent) ||
    input.targetGradePercent < 0 ||
    input.targetGradePercent > 150
  ) {
    return { ok: false, error: "Target grade must be between 0% and 150%." };
  }
  if (
    !Number.isFinite(input.finalWeightPercent) ||
    input.finalWeightPercent <= 0 ||
    input.finalWeightPercent >= 100
  ) {
    return { ok: false, error: "Final exam weight must be between 0% and 100% (exclusive)." };
  }

  const remainingWeight = new Decimal(100).minus(input.finalWeightPercent).div(100);
  const finalWeight = new Decimal(input.finalWeightPercent).div(100);
  const required = new Decimal(input.targetGradePercent)
    .minus(new Decimal(input.currentGradePercent).times(remainingWeight))
    .div(finalWeight)
    .toNumber();

  return {
    ok: true,
    data: {
      requiredFinalPercent: required,
      isExceeding100: required > 100,
      isAlreadyAchieved: required <= 0,
      courseworkWeightPercent: 100 - input.finalWeightPercent,
    },
  };
}
