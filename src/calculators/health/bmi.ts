import Decimal from "decimal.js";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type AdultBmiCategory =
  | "Underweight"
  | "Healthy weight"
  | "Overweight"
  | "Obesity class 1"
  | "Obesity class 2"
  | "Obesity class 3";

export interface BmiOutput {
  bmi: number;
  unroundedBmi: number;
  displayBmi: string;
  category: AdultBmiCategory;
  boundaryPrecisionNote?: string;
  weightKg: number;
  heightMeters: number;
}

const KG_PER_POUND = new Decimal("0.45359237");
const METERS_PER_INCH = new Decimal("0.0254");
const BOUNDARIES = [18.5, 25, 30, 35, 40] as const;

export function classifyAdultBmi(unroundedBmi: Decimal): AdultBmiCategory {
  if (unroundedBmi.lt(18.5)) return "Underweight";
  if (unroundedBmi.lt(25)) return "Healthy weight";
  if (unroundedBmi.lt(30)) return "Overweight";
  if (unroundedBmi.lt(35)) return "Obesity class 1";
  if (unroundedBmi.lt(40)) return "Obesity class 2";
  return "Obesity class 3";
}

function buildBmiOutput(weightKg: Decimal, heightMeters: Decimal): BmiOutput {
  const unrounded = weightKg.div(heightMeters.times(heightMeters));
  const category = classifyAdultBmi(unrounded);

  const rounded2 = unrounded.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const roundedCategory = classifyAdultBmi(rounded2);

  const crossedBoundary =
    roundedCategory !== category || BOUNDARIES.some((b) => unrounded.lt(b) && rounded2.gte(b));

  const displayBmi = crossedBoundary
    ? unrounded.toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toFixed(4)
    : rounded2.toFixed(2);

  return {
    bmi: rounded2.toNumber(),
    unroundedBmi: unrounded.toNumber(),
    displayBmi,
    category,
    boundaryPrecisionNote: crossedBoundary
      ? `Classification (${category}) uses the unrounded BMI (${displayBmi}) before 2-decimal rounding.`
      : undefined,
    weightKg: weightKg.toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toNumber(),
    heightMeters: heightMeters.toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toNumber(),
  };
}

export function calculateBmiMetric(
  weightKg: number,
  heightCm: number,
  ageYears = 25
): CalcOutcome<BmiOutput> {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm) || !Number.isFinite(ageYears)) {
    return { ok: false, error: "Enter valid age, weight, and height." };
  }
  if (ageYears < 20) {
    return {
      ok: false,
      error:
        "Adult BMI categories apply to adults aged 20 years and older. Pediatric BMI requires age- and sex-specific growth percentiles.",
    };
  }
  if (weightKg <= 0 || heightCm <= 0) {
    return { ok: false, error: "Weight and height must be greater than zero." };
  }
  const weightDec = new Decimal(weightKg);
  const heightMeters = new Decimal(heightCm).div(100);
  return { ok: true, data: buildBmiOutput(weightDec, heightMeters) };
}

export function calculateBmiImperial(
  weightLbs: number,
  feet: number,
  inches: number,
  ageYears = 25
): CalcOutcome<BmiOutput> {
  if (
    !Number.isFinite(weightLbs) ||
    !Number.isFinite(feet) ||
    !Number.isFinite(inches) ||
    !Number.isFinite(ageYears)
  ) {
    return { ok: false, error: "Enter valid age, weight, and height." };
  }
  if (ageYears < 20) {
    return {
      ok: false,
      error:
        "Adult BMI categories apply to adults aged 20 years and older. Pediatric BMI requires age- and sex-specific growth percentiles.",
    };
  }
  if (feet < 0 || inches < 0) {
    return { ok: false, error: "Height feet and inches cannot be negative." };
  }
  const totalInches = new Decimal(feet).times(12).plus(inches);
  if (weightLbs <= 0 || totalInches.lte(0)) {
    return { ok: false, error: "Weight and height must be greater than zero." };
  }

  const weightKg = new Decimal(weightLbs).times(KG_PER_POUND);
  const heightMeters = totalInches.times(METERS_PER_INCH);
  return { ok: true, data: buildBmiOutput(weightKg, heightMeters) };
}
