import Decimal from "decimal.js";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type CalorieFormulaId = "mifflin-st-jeor" | "harris-benedict-1984" | "katch-mcardle";

export type ActivityLevelId = "sedentary" | "light" | "moderate" | "very" | "extra";

export interface ActivityLevelOption {
  id: ActivityLevelId;
  label: string;
  multiplier: number;
  description: string;
}

export const ACTIVITY_LEVELS: readonly ActivityLevelOption[] = [
  {
    id: "sedentary",
    label: "Sedentary",
    multiplier: 1.2,
    description: "Mostly sitting, little exercise",
  },
  {
    id: "light",
    label: "Lightly active",
    multiplier: 1.375,
    description: "Some walking or light exercise",
  },
  {
    id: "moderate",
    label: "Moderately active",
    multiplier: 1.55,
    description: "Regular exercise and moderate daily movement",
  },
  {
    id: "very",
    label: "Very active",
    multiplier: 1.725,
    description: "Frequent vigorous exercise or physically demanding work",
  },
  {
    id: "extra",
    label: "Extra active",
    multiplier: 1.9,
    description: "Exceptionally demanding daily activity",
  },
] as const;

export interface CalorieInput {
  sex: "male" | "female";
  ageYears: number;
  weightKg: number;
  heightCm: number;
  activityMultiplier: number;
}

export interface CalorieOutput {
  bmr: number;
  maintenanceCalories: number;
}

export interface ActivityBreakdownRow {
  id: ActivityLevelId;
  label: string;
  multiplier: number;
  description: string;
  maintenanceCalories: number;
  aboveRestingCalories: number;
}

export interface CalorieEquationComparisonRow {
  formulaId: CalorieFormulaId;
  name: string;
  metricLabel: "REE" | "BMR" | "RMR";
  restingCalories: number | null;
  maintenanceCalories: number | null;
  missingRequirement?: string;
}

export interface CalorieEquationsInput {
  formula: CalorieFormulaId;
  sex: "male" | "female";
  ageYears: number;
  weightKg: number;
  heightCm: number;
  activityMultiplier: number;
  bodyFatPercent?: number;
  leanBodyMassKg?: number;
}

export interface CalorieEquationsOutput {
  selectedFormula: CalorieFormulaId;
  selectedFormulaName: string;
  metricLabel: "REE" | "BMR" | "RMR";
  restingCalories: number;
  maintenanceCalories: number;
  expenditureAboveResting: number;
  activityMultiplier: number;
  leanBodyMassKg?: number;
  activityBreakdown: readonly ActivityBreakdownRow[];
  comparison: readonly CalorieEquationComparisonRow[];
}

export function calculateDailyCalories({
  sex,
  ageYears,
  weightKg,
  heightCm,
  activityMultiplier,
}: CalorieInput): CalcOutcome<CalorieOutput> {
  if (
    !Number.isFinite(ageYears) ||
    !Number.isFinite(weightKg) ||
    !Number.isFinite(heightCm) ||
    !Number.isFinite(activityMultiplier)
  ) {
    return { ok: false, error: "Enter valid numeric values." };
  }
  if (ageYears <= 0 || weightKg <= 0 || heightCm <= 0) {
    return { ok: false, error: "Age, weight, and height must be greater than zero." };
  }
  const sexOffset = sex === "male" ? 5 : -161;
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * ageYears + sexOffset;
  const maintenance = bmr * activityMultiplier;
  return {
    ok: true,
    data: {
      bmr: Math.round(bmr),
      maintenanceCalories: Math.round(maintenance),
    },
  };
}

export function calculateMifflinStJeor(
  sex: "male" | "female",
  weightKg: number,
  heightCm: number,
  ageYears: number
): Decimal {
  const offset = sex === "male" ? 5 : -161;
  return new Decimal(10)
    .times(weightKg)
    .plus(new Decimal(6.25).times(heightCm))
    .minus(new Decimal(5).times(ageYears))
    .plus(offset);
}

/**
 * Revised Harris-Benedict equation (Roza & Shizgal, 1984).
 */
export function calculateHarrisBenedict1984(
  sex: "male" | "female",
  weightKg: number,
  heightCm: number,
  ageYears: number
): Decimal {
  if (sex === "male") {
    return new Decimal("88.362")
      .plus(new Decimal("13.397").times(weightKg))
      .plus(new Decimal("4.799").times(heightCm))
      .minus(new Decimal("5.677").times(ageYears));
  }
  return new Decimal("447.593")
    .plus(new Decimal("9.247").times(weightKg))
    .plus(new Decimal("3.098").times(heightCm))
    .minus(new Decimal("4.330").times(ageYears));
}

export function calculateKatchMcArdle(leanBodyMassKg: number): Decimal {
  return new Decimal(370).plus(new Decimal("21.6").times(leanBodyMassKg));
}

function toExactNumber(d: Decimal): number {
  return d.toDecimalPlaces(6, Decimal.ROUND_HALF_UP).toNumber();
}

export function calculateCalorieEquations(
  input: CalorieEquationsInput
): CalcOutcome<CalorieEquationsOutput> {
  if (!Number.isFinite(input.ageYears) || !Number.isFinite(input.activityMultiplier)) {
    return { ok: false, error: "Enter valid numeric values." };
  }
  if (input.ageYears < 18) {
    return {
      ok: false,
      error: "This adult energy expenditure calculator applies to adults aged 18 years and older.",
    };
  }
  if (input.activityMultiplier <= 0) {
    return { ok: false, error: "Activity multiplier must be greater than zero." };
  }

  let resolvedLbm: Decimal | undefined;
  if (input.leanBodyMassKg !== undefined) {
    if (!Number.isFinite(input.leanBodyMassKg) || input.leanBodyMassKg <= 0) {
      return { ok: false, error: "Lean body mass must be greater than zero." };
    }
    if (
      Number.isFinite(input.weightKg) &&
      input.weightKg > 0 &&
      input.leanBodyMassKg > input.weightKg
    ) {
      return { ok: false, error: "Lean body mass cannot exceed total body weight." };
    }
    resolvedLbm = new Decimal(input.leanBodyMassKg);
  } else if (input.bodyFatPercent !== undefined) {
    if (
      !Number.isFinite(input.bodyFatPercent) ||
      input.bodyFatPercent <= 0 ||
      input.bodyFatPercent >= 100
    ) {
      return { ok: false, error: "Body-fat percentage must be greater than 0% and below 100%." };
    }
    if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
      return { ok: false, error: "Weight must be greater than zero." };
    }
    resolvedLbm = new Decimal(input.weightKg).times(
      new Decimal(1).minus(new Decimal(input.bodyFatPercent).div(100))
    );
  }

  if (input.formula === "katch-mcardle" && !resolvedLbm) {
    return {
      ok: false,
      error: "Enter body-fat percentage or lean body mass for the Katch–McArdle equation.",
    };
  }

  const hasAnthropometrics =
    Number.isFinite(input.weightKg) &&
    input.weightKg > 0 &&
    Number.isFinite(input.heightCm) &&
    input.heightCm > 0;

  if (input.formula !== "katch-mcardle" && !hasAnthropometrics) {
    return { ok: false, error: "Weight and height must be greater than zero." };
  }

  const mifflinRee = hasAnthropometrics
    ? calculateMifflinStJeor(input.sex, input.weightKg, input.heightCm, input.ageYears)
    : null;
  const hbBmr = hasAnthropometrics
    ? calculateHarrisBenedict1984(input.sex, input.weightKg, input.heightCm, input.ageYears)
    : null;
  const katchRmr = resolvedLbm ? calculateKatchMcArdle(resolvedLbm.toNumber()) : null;

  if (mifflinRee && mifflinRee.lte(0)) {
    return { ok: false, error: "Calculated resting energy must be greater than zero." };
  }
  if (hbBmr && hbBmr.lte(0)) {
    return { ok: false, error: "Calculated resting energy must be greater than zero." };
  }

  const comparison: CalorieEquationComparisonRow[] = [
    mifflinRee
      ? {
          formulaId: "mifflin-st-jeor",
          name: "Mifflin–St Jeor (1990)",
          metricLabel: "REE",
          restingCalories: toExactNumber(mifflinRee),
          maintenanceCalories: toExactNumber(mifflinRee.times(input.activityMultiplier)),
        }
      : {
          formulaId: "mifflin-st-jeor",
          name: "Mifflin–St Jeor (1990)",
          metricLabel: "REE",
          restingCalories: null,
          maintenanceCalories: null,
          missingRequirement: "Height & weight required",
        },
    hbBmr
      ? {
          formulaId: "harris-benedict-1984",
          name: "Revised Harris–Benedict (1984)",
          metricLabel: "BMR",
          restingCalories: toExactNumber(hbBmr),
          maintenanceCalories: toExactNumber(hbBmr.times(input.activityMultiplier)),
        }
      : {
          formulaId: "harris-benedict-1984",
          name: "Revised Harris–Benedict (1984)",
          metricLabel: "BMR",
          restingCalories: null,
          maintenanceCalories: null,
          missingRequirement: "Height & weight required",
        },
    katchRmr
      ? {
          formulaId: "katch-mcardle",
          name: "Katch–McArdle",
          metricLabel: "RMR",
          restingCalories: toExactNumber(katchRmr),
          maintenanceCalories: toExactNumber(katchRmr.times(input.activityMultiplier)),
        }
      : {
          formulaId: "katch-mcardle",
          name: "Katch–McArdle",
          metricLabel: "RMR",
          restingCalories: null,
          maintenanceCalories: null,
          missingRequirement: "Body fat required",
        },
  ];

  const selectedRow = comparison.find((r) => r.formulaId === input.formula);
  const selectedRestingDecimal =
    input.formula === "mifflin-st-jeor"
      ? mifflinRee
      : input.formula === "harris-benedict-1984"
        ? hbBmr
        : katchRmr;

  if (!selectedRow || !selectedRestingDecimal) {
    return { ok: false, error: "Unable to compute the selected calorie equation." };
  }

  const maintenanceDec = selectedRestingDecimal.times(input.activityMultiplier);
  const aboveRestingDec = maintenanceDec.minus(selectedRestingDecimal);

  const activityBreakdown: ActivityBreakdownRow[] = ACTIVITY_LEVELS.map((lvl) => {
    const maint = selectedRestingDecimal.times(lvl.multiplier);
    const above = maint.minus(selectedRestingDecimal);
    return {
      id: lvl.id,
      label: lvl.label,
      multiplier: lvl.multiplier,
      description: lvl.description,
      maintenanceCalories: toExactNumber(maint),
      aboveRestingCalories: toExactNumber(above),
    };
  });

  return {
    ok: true,
    data: {
      selectedFormula: input.formula,
      selectedFormulaName: selectedRow.name,
      metricLabel: selectedRow.metricLabel,
      restingCalories: toExactNumber(selectedRestingDecimal),
      maintenanceCalories: toExactNumber(maintenanceDec),
      expenditureAboveResting: toExactNumber(aboveRestingDec),
      activityMultiplier: input.activityMultiplier,
      leanBodyMassKg: resolvedLbm ? toExactNumber(resolvedLbm) : undefined,
      activityBreakdown,
      comparison,
    },
  };
}
