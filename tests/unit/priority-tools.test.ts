import { describe, expect, it } from "vitest";
import { calculateAttendance } from "@/calculators/education/attendance";
import { calculateSemesterCgpa, convertCgpaToPercentage } from "@/calculators/education/gpa";
import { calculateRd } from "@/calculators/finance/rd";
import { calculateFd } from "@/calculators/finance/fd";
import { calculateCarLoan } from "@/calculators/finance/car-loan";
import { calculateGst } from "@/calculators/tax/gst";
import { CALCULATORS } from "@/data/calculators";
import { getPublishedFormulas } from "@/data/formulas";
import { PHASE2_CALCULATOR_EDUCATION as guides } from "@/data/phase2-calculator-education";

describe("Student guides", () => {
  it("checks the minimum attendance in every 75% table row", () => {
    const rows = guides["attendance-calculator"].referenceTable?.rows ?? [];
    expect(rows.length).toBeGreaterThan(5);
    for (const row of rows) {
      const [total, minimum, missed] = row.map(Number);
      expect(minimum + missed).toBe(total);
      expect(minimum / total).toBeGreaterThanOrEqual(0.75);
      expect((minimum - 1) / total).toBeLessThan(0.75);
    }
  });

  it("handles exact cutoffs without adding a class through floating-point error", () => {
    expect(
      calculateAttendance({ totalClasses: 10, classesAttended: 7, requiredPercent: 80 })
        .classesNeeded
    ).toBe(5);
    expect(
      calculateAttendance({ totalClasses: 40, classesAttended: 32, requiredPercent: 75 })
        .classesCanMiss
    ).toBe(2);
    expect(
      calculateAttendance({ totalClasses: 10, classesAttended: 7.5, requiredPercent: 75 }).valid
    ).toBe(false);
  });

  it("includes prior CGPA only with valid credits", () => {
    const semesters = [{ sgpa: 8, credits: 20 }];
    for (const options of [
      { previousCredits: 20 },
      { previousCgpa: 6 },
      { previousCgpa: 6, previousCredits: -1 },
      { previousCgpa: 11, previousCredits: 20 },
    ]) {
      expect(calculateSemesterCgpa(semesters, options).ok).toBe(false);
    }
    expect(
      calculateSemesterCgpa(semesters, { previousCgpa: 6, previousCredits: 60 })
    ).toMatchObject({ ok: true, data: { cgpa: 6.5, totalCredits: 80 } });
    expect(calculateSemesterCgpa([{ sgpa: NaN, credits: 20 }]).ok).toBe(false);
    expect(calculateSemesterCgpa([{ sgpa: 8, credits: 0 }]).ok).toBe(false);
  });

  it("uses the selected scheme and rejects out-of-range conversions", () => {
    expect(convertCgpaToPercentage(8.74, "vtu")).toEqual({ ok: true, data: 79.9 });
    expect(convertCgpaToPercentage(8.74, "anna")).toEqual({ ok: true, data: 87.4 });
    expect(convertCgpaToPercentage(0.6, "vtu").ok).toBe(false);
    expect(convertCgpaToPercentage(10.1, "anna").ok).toBe(false);
    expect(convertCgpaToPercentage(NaN, "anna").ok).toBe(false);
    const rows = guides["cgpa-calculator"].referenceTable?.rows ?? [];
    expect(rows).toHaveLength(6);
    for (const [cgpa, vtu, anna] of rows) {
      expect(convertCgpaToPercentage(Number(cgpa), "vtu")).toEqual({
        ok: true,
        data: parseFloat(vtu),
      });
      expect(convertCgpaToPercentage(Number(cgpa), "anna")).toEqual({
        ok: true,
        data: parseFloat(anna),
      });
    }
  });
});

it("pairs every formula guide with a published calculator covering that formula", () => {
  for (const guide of getPublishedFormulas()) {
    const tool = CALCULATORS.find(
      (t) => t.id === guide.relatedCalculatorId && t.status === "published"
    );
    expect(tool?.formulaIds).toContain(guide.id);
  }
});

it("matches rupee examples to the calculators at the stated timing and rates", () => {
  const rd = calculateRd({
    monthlyDeposit: 5000,
    annualRatePercent: 6.8,
    tenureMonths: 36,
    compoundingPerYear: 4,
    depositTiming: "beginning",
  });
  const fd = calculateFd({
    principal: 100000,
    annualRatePercent: 7,
    tenureYears: 5,
    compoundingPerYear: 4,
    payoutMode: "cumulative",
  });
  const car = calculateCarLoan({
    vehiclePrice: 1000000,
    downPayment: 200000,
    annualRatePercent: 9,
    termMonths: 60,
    currency: "INR",
    tradeInValue: 0,
    tradeInLoanBalance: 0,
    tradeInReducesTaxBase: false,
    salesTaxPercent: 0,
    registrationFees: 0,
    otherFinancedFees: 0,
  });
  if (!rd.ok || !fd.ok || !car.ok) throw new Error("Example inputs must be valid");
  for (const [id, value] of [
    ["rd", rd.data.maturityValue],
    ["fd", fd.data.maturityValue],
  ] as const) {
    expect(guides[id + "-calculator"].workedExamples[0].answer).toContain(
      value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    );
  }
  const answer = guides["car-loan-calculator"].workedExamples[1].answer;
  for (const value of [car.data.monthlyPayment, car.data.totalInterest]) {
    expect(answer).toContain(Math.round(value).toLocaleString("en-IN"));
  }
});

it("reverses GST at the preset and custom rates without splitting IGST", () => {
  for (const ratePercent of [0, 5, 18, 40, 12, 0.25]) {
    const supplyType = "inter-state";
    const add = calculateGst({ mode: "add", supplyType, amount: 2400, ratePercent });
    if (!add.ok) throw new Error(add.error);
    const remove = calculateGst({
      mode: "remove",
      supplyType,
      amount: add.data.totalAmount,
      ratePercent,
    });
    expect(remove).toMatchObject({
      ok: true,
      data: { baseAmount: 2400, igstAmount: 24 * ratePercent, cgstAmount: 0, sgstAmount: 0 },
    });
  }
  const input = { mode: "add", supplyType: "intra-state", amount: 100, ratePercent: 5 } as const;
  expect(calculateGst({ ...input, amount: NaN }).ok).toBe(false);
  expect(calculateGst({ ...input, ratePercent: NaN }).ok).toBe(false);
});
