import { describe, expect, it } from "vitest";
import { calculateExactAge } from "@/calculators/date-and-time/age";
import {
  calculateBusinessDays,
  calculateDateDifference,
  calculateDateOffset,
  calculateWorkingDaysOffset,
} from "@/calculators/date-and-time/date-diff";
import {
  calculateCumulativeGpa,
  calculateGpa,
  calculateTargetGpa,
} from "@/calculators/education/gpa";
import { calculateBmiImperial, calculateBmiMetric } from "@/calculators/health/bmi";
import { calculateCalorieEquations } from "@/calculators/health/calorie";
import {
  calculateDecreaseByPercent,
  calculateIncreaseByPercent,
  calculateOriginalFromPercent,
  calculatePercentChange,
  calculatePercentDifference,
  calculatePercentOf,
  calculatePercentagePoints,
  calculateReversePercentChange,
  calculateWhatPercent,
} from "@/calculators/mathematics/percentage";
import {
  calculateDiscount,
  calculateDiscountPercentageFromPrices,
  calculateDiscountWithTax,
  calculateFixedDiscount,
  calculateOriginalPriceFromSale,
  calculateSequentialDiscounts,
} from "@/calculators/shopping/discount";
import { convertUnitValue } from "@/calculators/converters/unit-converter";

describe("01. Percentage Calculator (all 9 modes)", () => {
  it("computes all 9 modes and rejects invalid zero denominators", () => {
    expect(calculatePercentOf(15, 200)).toMatchObject({ ok: true, data: { value: 30 } });
    expect(calculateWhatPercent(25, 200)).toMatchObject({ ok: true, data: { value: 12.5 } });
    expect(calculateWhatPercent(25, 0).ok).toBe(false);
    expect(calculateOriginalFromPercent(30, 15)).toMatchObject({ ok: true, data: { value: 200 } });
    expect(calculateOriginalFromPercent(30, 0).ok).toBe(false);
    expect(calculatePercentChange(100, 125)).toMatchObject({
      ok: true,
      data: { value: 25, direction: "increase" },
    });
    expect(calculatePercentChange(200, 150)).toMatchObject({
      ok: true,
      data: { value: -25, direction: "decrease" },
    });
    expect(calculatePercentChange(0, 100).ok).toBe(false);
    expect(calculateIncreaseByPercent(500, 20)).toMatchObject({ ok: true, data: { value: 600 } });
    expect(calculateDecreaseByPercent(500, 20)).toMatchObject({ ok: true, data: { value: 400 } });
    expect(calculatePercentDifference(80, 120)).toMatchObject({ ok: true, data: { value: 40 } });
    expect(calculatePercentDifference(0, 0).ok).toBe(false);
    expect(calculateReversePercentChange(120, 20)).toMatchObject({
      ok: true,
      data: { value: 100 },
    });
    expect(calculateReversePercentChange(120, -100).ok).toBe(false);
    expect(calculatePercentagePoints(20, 25)).toMatchObject({
      ok: true,
      data: { pointsChange: 5, relativeChangePercent: 25 },
    });
  });
});

describe("02. Age Calculator", () => {
  it("computes exact Gregorian age, leap years, Feb 29 conventions, and rejects invalid dates", () => {
    const res = calculateExactAge("2000-01-01", "2025-01-01");
    expect(res).toMatchObject({
      ok: true,
      data: { years: 25, months: 0, days: 0, totalDays: 9132, daysUntilNextBirthday: 0 },
    });

    // Feb 29 conventions in non-leap year 2025
    const feb28 = calculateExactAge("2000-02-29", "2025-02-27", "feb-28");
    expect(feb28.ok && feb28.data.daysUntilNextBirthday).toBe(1);
    const mar1 = calculateExactAge("2000-02-29", "2025-02-27", "mar-1");
    expect(mar1.ok && mar1.data.daysUntilNextBirthday).toBe(2);

    // Invalid dates & future dates
    expect(calculateExactAge("2025-02-30", "2025-03-01").ok).toBe(false);
    expect(calculateExactAge("1900-02-29", "2025-01-01").ok).toBe(false);
    expect(calculateExactAge("2026-01-01", "2025-01-01").ok).toBe(false);
  });
});

describe("03. Date Calculator", () => {
  it("handles elapsed vs inclusive days, month-end clamp, business days, and working-day offsets", () => {
    expect(calculateDateDifference("2025-01-01", "2025-01-31", false)).toMatchObject({
      ok: true,
      data: { elapsedDays: 30, inclusiveDays: 31, totalDays: 30 },
    });
    expect(calculateDateDifference("2025-01-01", "2025-01-31", true)).toMatchObject({
      ok: true,
      data: { totalDays: 31 },
    });
    expect(
      calculateDateOffset({ startDateIso: "2025-01-31", months: 1, direction: "add" })
    ).toMatchObject({ ok: true, data: { resultDateIso: "2025-02-28" } });

    const biz = calculateBusinessDays({
      startDateIso: "2025-01-01",
      endDateIso: "2025-01-07",
      holidays: ["2025-01-01", "2025-01-01", "2025-01-04"], // duplicate + weekend holiday
      includeStartDate: true,
      includeEndDate: true,
    });
    expect(biz).toMatchObject({
      ok: true,
      data: { totalCalendarDays: 7, workingDays: 4, weekendDaysCount: 2, excludedHolidaysCount: 1 },
    });

    expect(
      calculateWorkingDaysOffset({
        startDateIso: "2025-01-03", // Friday
        workingDaysCount: 1,
        direction: "add",
      })
    ).toMatchObject({ ok: true, data: { resultDateIso: "2025-01-06" } }); // Monday
  });
});

describe("04. BMI Calculator", () => {
  it("matches CDC adult BMI values, boundaries, and rejects under-20 ages", () => {
    expect(calculateBmiMetric(70, 175, 25)).toMatchObject({
      ok: true,
      data: { bmi: 22.86, category: "Healthy weight" },
    });
    expect(calculateBmiMetric(80, 180, 25)).toMatchObject({
      ok: true,
      data: { bmi: 24.69, category: "Healthy weight" },
    });
    expect(calculateBmiMetric(90, 180, 25)).toMatchObject({
      ok: true,
      data: { bmi: 27.78, category: "Overweight" },
    });
    expect(calculateBmiMetric(100, 175, 25)).toMatchObject({
      ok: true,
      data: { bmi: 32.65, category: "Obesity class 1" },
    });
    expect(calculateBmiMetric(70, 175, 19).ok).toBe(false);
    expect(calculateBmiImperial(154.32358, 5, 8.89764, 25)).toMatchObject({
      ok: true,
      data: { category: "Healthy weight" },
    });
  });
});

describe("05. Calorie Calculator", () => {
  it("computes Mifflin-St Jeor, Revised Harris-Benedict 1984, and Katch-McArdle accurately", () => {
    const male = calculateCalorieEquations({
      formula: "mifflin-st-jeor",
      sex: "male",
      ageYears: 30,
      heightCm: 180,
      weightKg: 80,
      bodyFatPercent: 20,
      activityMultiplier: 1.55,
    });
    expect(male.ok).toBe(true);
    if (male.ok) {
      expect(male.data.restingCalories).toBe(1780);
      expect(male.data.maintenanceCalories).toBe(2759);
      expect(male.data.expenditureAboveResting).toBe(979);
      expect(male.data.activityBreakdown).toEqual([
        expect.objectContaining({ id: "sedentary", multiplier: 1.2, maintenanceCalories: 2136 }),
        expect.objectContaining({ id: "light", multiplier: 1.375, maintenanceCalories: 2447.5 }),
        expect.objectContaining({ id: "moderate", multiplier: 1.55, maintenanceCalories: 2759 }),
        expect.objectContaining({ id: "very", multiplier: 1.725, maintenanceCalories: 3070.5 }),
        expect.objectContaining({ id: "extra", multiplier: 1.9, maintenanceCalories: 3382 }),
      ]);
      const hb = male.data.comparison.find((c) => c.formulaId === "harris-benedict-1984");
      const km = male.data.comparison.find((c) => c.formulaId === "katch-mcardle");
      expect(hb?.restingCalories).toBe(1853.632);
      expect(km?.restingCalories).toBe(1752.4);
    }

    const female = calculateCalorieEquations({
      formula: "mifflin-st-jeor",
      sex: "female",
      ageYears: 30,
      heightCm: 165,
      weightKg: 60,
      activityMultiplier: 1.2,
    });
    expect(female.ok).toBe(true);
    if (female.ok) {
      expect(female.data.restingCalories).toBe(1320.25);
      expect(female.data.maintenanceCalories).toBe(1584.3);
      const kmMissing = female.data.comparison.find((c) => c.formulaId === "katch-mcardle");
      expect(kmMissing?.missingRequirement).toBe("Body fat required");
      const hbFemale = female.data.comparison.find((c) => c.formulaId === "harris-benedict-1984");
      expect(hbFemale?.restingCalories).toBe(1383.683);
    }

    // Metric & Imperial equivalence (80 kg = 176.3698097 lb, 180 cm = 70.8661417 in)
    const imperialMale = calculateCalorieEquations({
      formula: "mifflin-st-jeor",
      sex: "male",
      ageYears: 30,
      heightCm: 70.86614173228347 * 2.54,
      weightKg: 176.36980974790205 * 0.45359237,
      activityMultiplier: 1.55,
    });
    expect(imperialMale.ok).toBe(true);
    if (imperialMale.ok) {
      expect(imperialMale.data.restingCalories).toBeCloseTo(1780, 4);
      expect(imperialMale.data.maintenanceCalories).toBeCloseTo(2759, 4);
    }

    // Direct lean body mass input for Katch-McArdle
    const directLbm = calculateCalorieEquations({
      formula: "katch-mcardle",
      sex: "male",
      ageYears: 30,
      heightCm: 180,
      weightKg: 80,
      leanBodyMassKg: 64,
      activityMultiplier: 1.55,
    });
    expect(directLbm.ok).toBe(true);
    if (directLbm.ok) {
      expect(directLbm.data.restingCalories).toBe(1752.4);
      expect(directLbm.data.maintenanceCalories).toBe(2716.22);
    }

    // Missing body-fat/LBM rejects Katch-McArdle
    expect(
      calculateCalorieEquations({
        formula: "katch-mcardle",
        sex: "male",
        ageYears: 30,
        heightCm: 180,
        weightKg: 80,
        activityMultiplier: 1.55,
      }).ok
    ).toBe(false);

    // Invalid inputs & under-18 eligibility rejection
    expect(
      calculateCalorieEquations({
        formula: "mifflin-st-jeor",
        sex: "male",
        ageYears: 17,
        heightCm: 170,
        weightKg: 65,
        activityMultiplier: 1.55,
      }).ok
    ).toBe(false);
    expect(
      calculateCalorieEquations({
        formula: "mifflin-st-jeor",
        sex: "male",
        ageYears: 30,
        heightCm: 180,
        weightKg: 0,
        activityMultiplier: 1.55,
      }).ok
    ).toBe(false);
  });
});

describe("06. Discount Calculator", () => {
  it("computes all 6 discount modes accurately", () => {
    expect(calculateDiscount(2000, 25)).toMatchObject({
      ok: true,
      data: { savingsAmount: 500, finalPrice: 1500 },
    });
    expect(calculateDiscountPercentageFromPrices(2000, 1500)).toMatchObject({
      ok: true,
      data: { effectiveDiscountPercent: 25, isPriceIncrease: false },
    });
    expect(calculateOriginalPriceFromSale(800, 20)).toMatchObject({
      ok: true,
      data: { originalPrice: 1000 },
    });
    expect(calculateOriginalPriceFromSale(0, 100).ok).toBe(false);
    expect(calculateSequentialDiscounts(1000, [20, 10])).toMatchObject({
      ok: true,
      data: { finalPrice: 720, savingsAmount: 280, effectiveDiscountPercent: 28 },
    });
    expect(calculateFixedDiscount(1000, 250)).toMatchObject({
      ok: true,
      data: { finalPrice: 750, effectiveDiscountPercent: 25 },
    });
    expect(
      calculateDiscountWithTax({
        originalPrice: 1000,
        discountPercent: 20,
        taxRatePercent: 18,
        taxMode: "tax-exclusive",
        taxOrder: "after-discount",
      })
    ).toMatchObject({ ok: true, data: { finalPrice: 944, taxAmount: 144 } });
  });
});

describe("07. GPA Calculator", () => {
  it("computes weighted semester, cumulative, and target GPA with status exclusions", () => {
    const sem = calculateGpa([
      { grade: "A", credits: 3 },
      { grade: "B", credits: 4 },
      { grade: "C", credits: 2 },
      { grade: "A", credits: 3, status: "pass-fail", includeInGpa: false },
    ]);
    expect(sem).toMatchObject({
      ok: true,
      data: { totalCredits: 9, totalQualityPoints: 28, gpa: 3.11 },
    });

    expect(
      calculateCumulativeGpa({
        previousGpa: 3.0,
        previousCredits: 60,
        currentGpa: 3.5,
        currentCredits: 15,
      })
    ).toMatchObject({ ok: true, data: { cumulativeGpa: 3.1, totalCredits: 75 } });

    expect(
      calculateTargetGpa({
        currentGpa: 3.0,
        completedCredits: 60,
        futureCredits: 15,
        targetGpa: 3.2,
      })
    ).toMatchObject({ ok: true, data: { requiredFutureGpa: 4.0, isAchievable: true } });
  });
});

describe("08-15. Bidirectional Unit Converters", () => {
  it("verifies exact reference constants, round-trip accuracy, and edge cases", () => {
    const kgToLb = convertUnitValue({
      pairSlug: "kg-to-lbs",
      rawValue: 10,
      fromUnitId: "kg",
      toUnitId: "lbs",
    });
    expect(kgToLb.ok && Math.abs(kgToLb.data.value - 22.0462262185) < 1e-8).toBe(true);
    if (kgToLb.ok) {
      const roundTrip = convertUnitValue({
        pairSlug: "kg-to-lbs",
        rawValue: kgToLb.data.value,
        fromUnitId: "lbs",
        toUnitId: "kg",
      });
      expect(roundTrip.ok && Math.abs(roundTrip.data.value - 10) < 1e-9).toBe(true);
    }
    expect(
      convertUnitValue({ pairSlug: "kg-to-lbs", rawValue: -1, fromUnitId: "kg", toUnitId: "lbs" })
        .ok
    ).toBe(false);

    expect(
      convertUnitValue({
        pairSlug: "cm-to-inches",
        rawValue: 2.54,
        fromUnitId: "cm",
        toUnitId: "in",
      })
    ).toMatchObject({ ok: true, data: { value: 1 } });

    expect(
      convertUnitValue({
        pairSlug: "celsius-to-fahrenheit",
        rawValue: -40,
        fromUnitId: "c",
        toUnitId: "f",
      })
    ).toMatchObject({ ok: true, data: { value: -40 } });
    expect(
      convertUnitValue({
        pairSlug: "celsius-to-fahrenheit",
        rawValue: -274,
        fromUnitId: "c",
        toUnitId: "f",
      }).ok
    ).toBe(false);

    expect(
      convertUnitValue({
        pairSlug: "feet-to-meters",
        rawValue: 10,
        fromUnitId: "ft",
        toUnitId: "m",
      })
    ).toMatchObject({ ok: true, data: { value: 3.048 } });

    expect(
      convertUnitValue({
        pairSlug: "liters-to-gallons",
        rawValue: 10,
        fromUnitId: "us-gal",
        toUnitId: "l",
      })
    ).toMatchObject({ ok: true, data: { value: 37.85411784 } });
    expect(
      convertUnitValue({
        pairSlug: "liters-to-gallons",
        rawValue: 10,
        fromUnitId: "imp-gal",
        toUnitId: "l",
      })
    ).toMatchObject({ ok: true, data: { value: 45.4609 } });

    expect(
      convertUnitValue({ pairSlug: "km-to-miles", rawValue: 10, fromUnitId: "mi", toUnitId: "km" })
    ).toMatchObject({ ok: true, data: { value: 16.09344 } });

    expect(
      convertUnitValue({ pairSlug: "mb-to-gb", rawValue: 1024, fromUnitId: "mb", toUnitId: "gb" })
    ).toMatchObject({ ok: true, data: { value: 1.024 } });
    expect(
      convertUnitValue({ pairSlug: "mb-to-gb", rawValue: 1024, fromUnitId: "mib", toUnitId: "gib" })
    ).toMatchObject({ ok: true, data: { value: 1 } });

    expect(
      convertUnitValue({
        pairSlug: "hours-to-minutes",
        rawValue: 2.25,
        fromUnitId: "hr",
        toUnitId: "min",
      })
    ).toMatchObject({ ok: true, data: { value: 135 } });
  });
});
