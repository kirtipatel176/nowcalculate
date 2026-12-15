import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export interface UsNavyBodyFatInput {
  sex: "male" | "female";
  unitSystem: "metric" | "us";
  height: number; // cm if metric, inches if us
  neck: number; // cm if metric, inches if us
  waist: number; // cm if metric, inches if us
  hip?: number; // required for female; cm if metric, inches if us
  weightKg?: number;
}

export interface UsNavyBodyFatOutput {
  bodyFatPercent: number;
  leanBodyMassKg?: number;
  fatMassKg?: number;
}

/**
 * Hodgdon & Beckett (1984) U.S. Navy Circumference Method.
 * Converted strictly to inches internally per original equation specification:
 * - Male: %BF = 86.010 * log10(waist - neck) - 70.041 * log10(height) + 36.76
 * - Female: %BF = 163.205 * log10(waist + hip - neck) - 97.684 * log10(height) - 78.387
 */
export function calculateUsNavyBodyFat(
  input: UsNavyBodyFatInput
): CalcOutcome<UsNavyBodyFatOutput> {
  const toInches = input.unitSystem === "metric" ? 1 / 2.54 : 1;
  const hIn = input.height * toInches;
  const nIn = input.neck * toInches;
  const wIn = input.waist * toInches;
  const hipIn = (input.hip ?? 0) * toInches;

  if (
    !Number.isFinite(hIn) ||
    hIn <= 0 ||
    !Number.isFinite(nIn) ||
    nIn <= 0 ||
    !Number.isFinite(wIn) ||
    wIn <= 0
  ) {
    return { ok: false, error: "Height, neck, and waist measurements must be greater than zero." };
  }

  let bf = 0;
  if (input.sex === "male") {
    const diff = wIn - nIn;
    if (diff <= 0) {
      return { ok: false, error: "Waist circumference must be greater than neck circumference." };
    }
    bf = 86.01 * Math.log10(diff) - 70.041 * Math.log10(hIn) + 36.76;
  } else {
    if (!Number.isFinite(hipIn) || hipIn <= 0) {
      return { ok: false, error: "Hip circumference is required for the female equation." };
    }
    const sum = wIn + hipIn - nIn;
    if (sum <= 0) {
      return { ok: false, error: "Waist plus hip must be greater than neck circumference." };
    }
    bf = 163.205 * Math.log10(sum) - 97.684 * Math.log10(hIn) - 78.387;
  }

  if (!Number.isFinite(bf) || bf < 1 || bf > 75) {
    return {
      ok: false,
      error:
        "Estimated body fat falls outside valid physiological bounds (1%–75%). Check measurements.",
    };
  }

  let fatMassKg: number | undefined;
  let leanBodyMassKg: number | undefined;
  if (input.weightKg !== undefined && Number.isFinite(input.weightKg) && input.weightKg > 0) {
    fatMassKg = (input.weightKg * bf) / 100;
    leanBodyMassKg = input.weightKg - fatMassKg;
  }

  return {
    ok: true,
    data: {
      bodyFatPercent: bf,
      fatMassKg,
      leanBodyMassKg,
    },
  };
}
