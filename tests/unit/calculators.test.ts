import { describe, expect, it } from "vitest";
import { convertUnitValue } from "@/calculators/converters/unit-converter";
import { calculateExactAge } from "@/calculators/date-and-time/age";
import { calculateDateDifference } from "@/calculators/date-and-time/date-diff";
import { calculateGpa } from "@/calculators/education/gpa";
import { calculateCompoundInterest } from "@/calculators/finance/compound-interest";
import { calculateEmi } from "@/calculators/finance/emi";
import { calculateBmiImperial, calculateBmiMetric } from "@/calculators/health/bmi";
import { calculateDailyCalories } from "@/calculators/health/calorie";
import {
  calculatePercentChange,
  calculatePercentOf,
  calculateWhatPercent,
} from "@/calculators/mathematics/percentage";
import { evaluateScientificExpression } from "@/calculators/mathematics/scientific";
import { calculateDiscount } from "@/calculators/shopping/discount";

describe("Domain calculation engines", () => {
  it("calculates percentage formulas accurately and guards zero divisor", () => {
    expect(calculatePercentOf(15, 200)).toEqual({
      ok: true,
      data: { value: 30, formatted: "30" },
    });
    expect(calculateWhatPercent(45, 60)).toEqual({
      ok: true,
      data: { value: 75, formatted: "75" },
    });
    expect(calculateWhatPercent(10, 0).ok).toBe(false);
    expect(calculatePercentChange(100, 125)).toEqual({
      ok: true,
      data: { value: 25, formatted: "25", direction: "increase" },
    });
  });

  it("evaluates scientific expressions safely without eval", () => {
    expect(evaluateScientificExpression("sin(30) + sqrt(16)", "deg")).toEqual({
      ok: true,
      value: 4.5,
      formatted: "4.5",
    });
    expect(evaluateScientificExpression("2^5", "rad")).toEqual({
      ok: true,
      value: 32,
      formatted: "32",
    });
    expect(evaluateScientificExpression("10 / 0").ok).toBe(false);
  });

  it("calculates EMI and compound interest accurately", () => {
    const emi = calculateEmi({ principal: 100000, annualRatePercent: 12, tenureMonths: 12 });
    expect(emi.ok).toBe(true);
    if (emi.ok) {
      expect(emi.data.monthlyPayment).toBe(8884.88);
    }

    const zeroRateEmi = calculateEmi({ principal: 1200, annualRatePercent: 0, tenureMonths: 12 });
    expect(zeroRateEmi).toEqual({
      ok: true,
      data: { monthlyPayment: 100, totalPayment: 1200, totalInterest: 0 },
    });

    const ci = calculateCompoundInterest({
      principal: 10000,
      monthlyContribution: 0,
      annualRatePercent: 6,
      years: 5,
      compoundingPerYear: 12,
    });
    expect(ci.ok).toBe(true);
    if (ci.ok) {
      expect(ci.data.futureValue).toBe(13488.5);
    }
  });

  it("calculates BMI and daily calories", () => {
    expect(calculateBmiMetric(70, 175)).toMatchObject({
      ok: true,
      data: { bmi: 22.86, category: "Healthy weight" },
    });
    expect(calculateBmiImperial(154, 5, 9).ok).toBe(true);

    const cal = calculateDailyCalories({
      sex: "male",
      ageYears: 30,
      weightKg: 70,
      heightCm: 175,
      activityMultiplier: 1.55,
    });
    expect(cal.ok).toBe(true);
    if (cal.ok) {
      expect(cal.data.bmr).toBe(1649);
    }
  });

  it("calculates exact age, date differences, discounts, and GPA", () => {
    const age = calculateExactAge("2000-01-01", "2026-01-01");
    expect(age.ok).toBe(true);
    if (age.ok) {
      expect(age.data.years).toBe(26);
      expect(age.data.months).toBe(0);
      expect(age.data.days).toBe(0);
    }

    const diff = calculateDateDifference("2026-01-01", "2026-01-15");
    expect(diff.ok).toBe(true);
    if (diff.ok) {
      expect(diff.data.totalDays).toBe(14);
      expect(diff.data.weeks).toBe(2);
    }

    expect(calculateDiscount(100, 20, 10)).toMatchObject({
      ok: true,
      data: { savingsAmount: 20, discountedPrice: 80, finalPrice: 88 },
    });

    const gpa = calculateGpa([
      { grade: "A", credits: 4 },
      { grade: "B", credits: 4 },
    ]);
    expect(gpa).toMatchObject({
      ok: true,
      data: { gpa: 3.5, totalCredits: 8, totalQualityPoints: 28 },
    });
  });

  it("distinguishes US vs Imperial gallons, SI vs binary storage, and temperature scales", () => {
    const usGal = convertUnitValue({
      pairSlug: "liters-to-gallons",
      rawValue: 3.785411784,
      fromUnitId: "l",
      toUnitId: "us-gal",
    });
    expect(usGal.ok && usGal.data.value).toBeCloseTo(1, 6);

    const impGal = convertUnitValue({
      pairSlug: "liters-to-gallons",
      rawValue: 4.54609,
      fromUnitId: "l",
      toUnitId: "imp-gal",
    });
    expect(impGal.ok && impGal.data.value).toBeCloseTo(1, 6);

    const siStorage = convertUnitValue({
      pairSlug: "mb-to-gb",
      rawValue: 1000,
      fromUnitId: "mb",
      toUnitId: "gb",
    });
    expect(siStorage.ok && siStorage.data.value).toBe(1);

    const binStorage = convertUnitValue({
      pairSlug: "mb-to-gb",
      rawValue: 1024,
      fromUnitId: "mib",
      toUnitId: "gib",
    });
    expect(binStorage.ok && binStorage.data.value).toBe(1);

    const temp = convertUnitValue({
      pairSlug: "celsius-to-fahrenheit",
      rawValue: 100,
      fromUnitId: "c",
      toUnitId: "f",
    });
    expect(temp.ok && temp.data.value).toBe(212);
  });
});
