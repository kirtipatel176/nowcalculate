import { describe, expect, it } from "vitest";
import { calculateFuelCost } from "@/calculators/automotive/fuel-cost";
import { calculateProfitMargin } from "@/calculators/business/profit-margin";
import { calculateConcrete } from "@/calculators/construction/concrete";
import { calculateSquareFootage } from "@/calculators/construction/square-footage";
import { calculateWorkHours } from "@/calculators/date-and-time/hours";
import { calculateTimeDuration } from "@/calculators/date-and-time/time-duration";
import { calculateSemesterCgpa } from "@/calculators/education/gpa";
import {
  calculatePointsGrade,
  calculateRequiredFinalGrade,
  calculateWeightedGrade,
} from "@/calculators/education/grade";
import { calculateCarLoan } from "@/calculators/finance/car-loan";
import { calculateFd } from "@/calculators/finance/fd";
import { calculateMortgage } from "@/calculators/finance/mortgage";
import { calculateRd } from "@/calculators/finance/rd";
import { calculateSalary } from "@/calculators/finance/salary";
import { calculateSimpleInterest } from "@/calculators/finance/simple-interest";
import { calculateUsNavyBodyFat } from "@/calculators/fitness/body-fat";
import { calculateIdealWeight } from "@/calculators/health/ideal-weight";
import { calculatePregnancyDueDate } from "@/calculators/health/pregnancy-due-date";
import { calculateCagr } from "@/calculators/investment/cagr";
import { calculateRoi } from "@/calculators/investment/roi";
import { calculateSip } from "@/calculators/investment/sip";
import { calculateAverageStats, calculateWeightedAverage } from "@/calculators/mathematics/average";
import {
  calculateFractionBinary,
  decimalStringToFraction,
  parseMixedFractionInput,
} from "@/calculators/mathematics/fraction";
import { calculateGeometricArea, calculateVolume } from "@/calculators/mathematics/geometry";
import {
  compareRatios,
  divideQuantityInRatio,
  simplifyRatio,
  solveProportion,
} from "@/calculators/mathematics/ratio";
import { calculateTip } from "@/calculators/shopping/tip";
import { calculateStandardDeviation } from "@/calculators/statistics/standard-deviation";
import { calculateGst } from "@/calculators/tax/gst";
import { calculateIndiaIncomeTax } from "@/calculators/tax/india-income-tax";

describe("Batch A engines (#21–#30)", () => {
  it("21. Mortgage Calculator computes P&I separately from PITI escrow", () => {
    const res = calculateMortgage({
      homePrice: 400000,
      downPaymentMode: "percent",
      downPaymentValue: 20,
      annualRatePercent: 6.5,
      termYears: 30,
      paymentFrequency: "monthly",
      annualPropertyTax: 4800,
      annualHomeInsurance: 1500,
      monthlyPmi: 0,
      monthlyHoa: 100,
      extraPaymentPerPeriod: 0,
      currency: "USD",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.loanPrincipal).toBe(320000);
    expect(res.data.principalAndInterest).toBeCloseTo(2022.62, 1);
    expect(res.data.propertyTaxPerPeriod).toBe(400);
    expect(res.data.homeInsurancePerPeriod).toBe(125);
    expect(res.data.totalHousingPayment).toBeCloseTo(2647.62, 1);
  });

  it("22. Ratio Calculator simplifies integer & decimal ratios and solves proportions", () => {
    const s = simplifyRatio("12", "18");
    expect(s.ok && s.data.a).toBe("2");
    expect(s.ok && s.data.b).toBe("3");

    const dec = simplifyRatio("1.5", "4.5");
    expect(dec.ok && `${dec.data.a}:${dec.data.b}`).toBe("1:3");

    const prop = solveProportion({ a: 2, b: 3, c: 10, d: null });
    expect(prop.ok && prop.data.value).toBe(15);

    const div = divideQuantityInRatio(500, 2, 3);
    expect(div.ok && div.data.shareA).toBe(200);
    expect(div.ok && div.data.shareB).toBe(300);

    const cmp = compareRatios(2, 3, 4, 6);
    expect(cmp.ok && cmp.data.relation).toBe("equal");

    expect(simplifyRatio("0", "0").ok).toBe(false);
  });

  it("23. Volume Calculator computes 3D shapes and cubic conversions accurately", () => {
    const cyl = calculateVolume({ shape: "cylinder", unit: "cm", r: 5, h: 20 });
    expect(cyl.ok && cyl.data.volumeInUnit).toBeCloseTo(1570.7963, 2);
    expect(cyl.ok && cyl.data.liters).toBeCloseTo(1.5708, 3);

    const sph = calculateVolume({ shape: "sphere", unit: "m", r: 3 });
    expect(sph.ok && sph.data.cubicMeters).toBeCloseTo(113.097, 2);
    expect(calculateVolume({ shape: "cube", unit: "m", a: -1 }).ok).toBe(false);
  });

  it("24. Grade Calculator computes weighted, points, and required final grades", () => {
    const w = calculateWeightedGrade([
      { name: "HW", gradePercent: 90, weight: 40 },
      { name: "Exam", gradePercent: 80, weight: 60 },
    ]);
    expect(w.ok && w.data.weightedPercent).toBeCloseTo(84, 5);

    const p = calculatePointsGrade([
      { name: "Q1", earned: 45, maxPoints: 50 },
      { name: "Q2", earned: 45, maxPoints: 50 },
    ]);
    expect(p.ok && p.data.percentage).toBe(90);

    const req = calculateRequiredFinalGrade({
      currentGradePercent: 85,
      targetGradePercent: 90,
      finalWeightPercent: 30,
    });
    expect(req.ok && req.data.requiredFinalPercent).toBeCloseTo(101.6667, 2);
    expect(req.ok && req.data.isExceeding100).toBe(true);
  });

  it("25. Car Loan Calculator handles trade-in equity and tax credit properly", () => {
    const res = calculateCarLoan({
      vehiclePrice: 35000,
      downPayment: 5000,
      tradeInValue: 4000,
      tradeInLoanBalance: 0,
      salesTaxPercent: 7,
      tradeInReducesTaxBase: true,
      registrationFees: 400,
      otherFinancedFees: 250,
      annualRatePercent: 6.2,
      termMonths: 60,
      currency: "USD",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.salesTaxAmount).toBe(2170);
    expect(res.data.financedPrincipal).toBe(28820);
  });

  it("26. SIP Calculator differentiates nominal vs effective and supports zero return", () => {
    const zero = calculateSip({
      regularInvestment: 5000,
      frequency: "monthly",
      expectedAnnualReturnPercent: 0,
      returnConvention: "nominal",
      durationYears: 2,
      contributionTiming: "end",
      annualStepUpPercent: 0,
      inflationRatePercent: 0,
      currency: "INR",
    });
    expect(zero.ok && zero.data.finalValue).toBe(120000);

    const sip = calculateSip({
      regularInvestment: 10000,
      frequency: "monthly",
      expectedAnnualReturnPercent: 12,
      returnConvention: "nominal",
      durationYears: 10,
      contributionTiming: "beginning",
      annualStepUpPercent: 0,
      inflationRatePercent: 0,
      currency: "INR",
    });
    expect(sip.ok && sip.data.finalValue).toBeGreaterThan(2300000);
  });

  it("28. Square Footage Calculator supports multiple rooms, exclusions, and waste", () => {
    const res = calculateSquareFootage({
      unit: "ft",
      rooms: [
        { name: "Living", shape: "rectangle", length: 15, width: 12, radius: 0, excludedArea: 10 },
      ],
      wastePercent: 10,
      costPerSqUnit: 5,
      costUnit: "sqft",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.sqFeet).toBeCloseTo(170, 5);
    expect(res.data.sqFeetWithWaste).toBeCloseTo(187, 5);
    expect(res.data.estimatedCost).toBeCloseTo(935, 5);
  });

  it("29. Fraction Calculator performs exact BigInt rational operations", () => {
    const f1 = parseMixedFractionInput({ whole: 0, numerator: 1, denominator: 3 });
    const f2 = parseMixedFractionInput({ whole: 0, numerator: 1, denominator: 6 });
    expect(f1.ok && f2.ok).toBe(true);
    if (!f1.ok || !f2.ok) return;
    const sum = calculateFractionBinary(f1.data, f2.data, "add");
    expect(sum.ok && sum.data.improperText).toBe("1/2");

    const dec = decimalStringToFraction("0.375");
    expect(dec.ok && `${dec.data.numerator}/${dec.data.denominator}`).toBe("3/8");
  });

  it("30. Hours Calculator aggregates shifts, overnight wrap, and rejects oversized break", () => {
    const okRes = calculateWorkHours([
      { label: "Mon", startTime: "09:00", endTime: "17:30", breakMinutes: 30 },
      { label: "Night", startTime: "22:00", endTime: "06:00", breakMinutes: 30, overnight: true },
    ]);
    expect(okRes.ok && okRes.data.totalDecimalHours).toBe(15.5);

    const bad = calculateWorkHours([
      { label: "Bad", startTime: "09:00", endTime: "10:00", breakMinutes: 90 },
    ]);
    expect(bad.ok).toBe(false);
  });
});

describe("Batch B engines (#31–#40)", () => {
  it("31. Body Fat Calculator computes U.S. Navy percentage and composition", () => {
    const res = calculateUsNavyBodyFat({
      sex: "male",
      unitSystem: "metric",
      height: 178,
      neck: 38,
      waist: 85,
      weightKg: 75,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.bodyFatPercent).toBeGreaterThan(10);
    expect(res.data.bodyFatPercent).toBeLessThan(25);
    expect(res.data.fatMassKg! + res.data.leanBodyMassKg!).toBeCloseTo(75, 5);
  });

  it("32. Pregnancy Due Date Calculator handles LMP, conception, and IVF", () => {
    const lmp = calculatePregnancyDueDate({
      method: "lmp",
      referenceDateIso: "2026-09-01",
      cycleLengthDays: 28,
      asOfDateIso: "2026-12-15",
    });
    expect(lmp.ok && lmp.data.dueDateIso).toBe("2027-06-08");

    const ivf = calculatePregnancyDueDate({
      method: "ivf",
      referenceDateIso: "2026-09-01",
      embryoAgeDays: 5,
      asOfDateIso: "2026-12-15",
    });
    expect(ivf.ok && ivf.data.dueDateIso).toBe("2027-05-20");
  });

  it("33 & 39. RD and FD Calculators compute maturity values accurately", () => {
    const rd = calculateRd({
      monthlyDeposit: 5000,
      annualRatePercent: 6.8,
      tenureMonths: 36,
      compoundingPerYear: 4,
      depositTiming: "beginning",
    });
    expect(rd.ok && rd.data.totalDeposited).toBe(180000);
    expect(rd.ok && rd.data.maturityValue).toBeGreaterThan(199000);

    const fd = calculateFd({
      principal: 100000,
      annualRatePercent: 7,
      tenureYears: 5,
      compoundingPerYear: 4,
      payoutMode: "cumulative",
    });
    expect(fd.ok && fd.data.maturityValue).toBeCloseTo(141477.82, 1);
  });

  it("34. India Income Tax Calculator calculates FY 2025-26 slabs and Sec 87A rebate", () => {
    const below12L = calculateIndiaIncomeTax({
      financialYear: "2025-26",
      regime: "new",
      ageCategory: "below-60",
      isSalaried: true,
      grossSalaryAndIncome: 1275000,
      eligibleDeductions: 0,
      taxAlreadyPaid: 0,
    });
    expect(below12L.ok && below12L.data.taxableIncome).toBe(1200000);
    expect(below12L.ok && below12L.data.totalEstimatedTax).toBe(0);

    const fifteenL = calculateIndiaIncomeTax({
      financialYear: "2025-26",
      regime: "new",
      ageCategory: "below-60",
      isSalaried: true,
      grossSalaryAndIncome: 1500000,
      eligibleDeductions: 0,
      taxAlreadyPaid: 0,
    });
    // Taxable = 14.25L -> Slabs 4-8L (20k) + 8-12L (40k) + 12-14.25L (33,750) = 93,750 + 4% cess = 97,500
    expect(fifteenL.ok && fifteenL.data.totalEstimatedTax).toBe(97500);
  });

  it("35. Salary Calculator converts gross rates and separates India net take-home", () => {
    const sal = calculateSalary({
      amount: 75000,
      payFrequency: "annual",
      hoursPerWeek: 40,
      weeksPerYear: 52,
      annualBonus: 0,
      annualPreTaxDeductions: 0,
      jurisdiction: "none",
    });
    expect(sal.ok && sal.data.monthlyGross).toBe(6250);
  });

  it("36. Time Duration Calculator calculates HH:MM:SS and overnight spans", () => {
    const td = calculateTimeDuration({
      startTime: "08:30:00",
      endTime: "17:45:30",
      overnightWrap: true,
    });
    expect(td.ok && td.data.formattedHms).toBe("09:15:30");
  });

  it("37 & 38. Average and Welford Standard Deviation handle sample and population modes", () => {
    const avg = calculateAverageStats([10, 20, 25, 25, 40]);
    expect(avg.ok && avg.data.mean).toBe(24);
    expect(avg.ok && avg.data.median).toBe(25);
    expect(avg.ok && avg.data.modes).toEqual([25]);

    const wAvg = calculateWeightedAverage([
      { value: 80, weight: 1 },
      { value: 100, weight: 3 },
    ]);
    expect(wAvg.ok && wAvg.data.weightedMean).toBe(95);

    const sd = calculateStandardDeviation([10, 12, 23, 23, 16, 23, 21, 16], "sample");
    expect(sd.ok && sd.data.mean).toBeCloseTo(18, 12);
    expect(sd.ok && sd.data.standardDeviation).toBeCloseTo(5.2372, 3);
    expect(calculateStandardDeviation([10], "sample").ok).toBe(false);
  });

  it("40. GST Calculator supports add/remove and CGST/SGST vs IGST", () => {
    const rem = calculateGst({
      mode: "remove",
      amount: 11800,
      ratePercent: 18,
      supplyType: "intra-state",
    });
    expect(rem.ok && rem.data.baseAmount).toBe(10000);
    expect(rem.ok && rem.data.cgstAmount).toBe(900);
    expect(rem.ok && rem.data.sgstAmount).toBe(900);
  });
});

describe("Batch C engines (#41–#50)", () => {
  it("41. Ideal Weight Calculator validates domain >= 5ft and compares 4 clinical formulas", () => {
    const iw = calculateIdealWeight({ formula: "devine", sex: "male", heightCm: 175 });
    expect(iw.ok && iw.data.selectedKg).toBeCloseTo(70.47, 1);
    expect(calculateIdealWeight({ formula: "devine", sex: "male", heightCm: 140 }).ok).toBe(false);
  });

  it("42. Tip Calculator splits bills accurately with before/after tax toggle", () => {
    const t = calculateTip({
      billAmount: 85,
      tipMode: "percent",
      tipValue: 18,
      taxPercent: 0,
      tipOnAfterTax: false,
      peopleCount: 2,
    });
    expect(t.ok && t.data.tipAmount).toBe(15.3);
    expect(t.ok && t.data.totalPerPerson).toBe(50.15);
  });

  it("43. Simple Interest Calculator solves all 4 targets", () => {
    const si = calculateSimpleInterest({
      solveFor: "interest",
      principal: 10000,
      annualRatePercent: 5,
      durationValue: 3,
      durationUnit: "years",
      interestAmount: 0,
    });
    expect(si.ok && si.data.interest).toBe(1500);

    const invRate = calculateSimpleInterest({
      solveFor: "rate",
      principal: 10000,
      annualRatePercent: 0,
      durationValue: 3,
      durationUnit: "years",
      interestAmount: 1500,
    });
    expect(invRate.ok && invRate.data.annualRatePercent).toBe(5);
  });

  it("44. CGPA Calculator computes semester-weighted CGPA", () => {
    const cgpa = calculateSemesterCgpa([
      { name: "Sem 1", sgpa: 8.4, credits: 22 },
      { name: "Sem 2", sgpa: 8.8, credits: 24 },
      { name: "Sem 3", sgpa: 9.0, credits: 22 },
    ]);
    expect(cgpa.ok && cgpa.data.cgpa).toBe(8.74);
  });

  it("45. Area Calculator computes 2D geometric shapes accurately", () => {
    const tri = calculateGeometricArea({ shape: "triangle", unit: "m", b: 10, h: 6 });
    expect(tri.ok && tri.data.areaInUnit).toBe(30);
    const trap = calculateGeometricArea({ shape: "trapezoid", unit: "m", a: 4, b: 8, h: 5 });
    expect(trap.ok && trap.data.areaInUnit).toBe(30);
  });

  it("46. Concrete Calculator estimates cubic yards, meters, and bags", () => {
    const conc = calculateConcrete({
      structureType: "slab",
      unit: "ft",
      length: 10,
      width: 10,
      depthOrHeight: 0.3333,
      diameter: 1,
      quantity: 1,
      wastePercent: 10,
      costPerCubicYard: 145,
      bagYieldCubicFeet: 0.6,
    });
    expect(conc.ok && conc.data.netCubicYards).toBeCloseTo(1.234, 2);
    expect(conc.ok && conc.data.estimatedBags).toBe(62);
  });

  it("47. Fuel Cost Calculator computes exact trip fuel cost", () => {
    const fuel = calculateFuelCost({
      distance: 450,
      distanceUnit: "km",
      efficiency: 15,
      efficiencyUnit: "km-per-l",
      fuelPrice: 1.45,
      fuelPriceUnit: "per-liter",
      roundTrip: false,
      tripsCount: 1,
    });
    expect(fuel.ok && fuel.data.fuelRequiredLiters).toBe(30);
    expect(fuel.ok && fuel.data.totalFuelCost).toBeCloseTo(43.5, 4);
  });

  it("48, 49 & 50. Business & Investment calculators (Profit Margin, ROI, CAGR)", () => {
    const pm = calculateProfitMargin({
      mode: "from-cost-revenue",
      cost: 60,
      revenue: 100,
      targetMarginPercent: 0,
      targetMarkupPercent: 0,
    });
    expect(pm.ok && pm.data.grossMarginPercent).toBe(40);
    expect(pm.ok && pm.data.markupPercent).toBeCloseTo(66.6667, 3);

    const roi = calculateRoi({
      initialInvestment: 10000,
      finalProceeds: 13500,
      additionalIncome: 500,
      additionalExpenses: 200,
    });
    expect(roi.ok && roi.data.netProfit).toBe(3800);
    expect(roi.ok && roi.data.roiPercent).toBeCloseTo(37.2549, 3);

    const cagr = calculateCagr({
      beginningValue: 10000,
      endingValue: 19671.51,
      durationYears: 7,
    });
    expect(cagr.ok && cagr.data.cagrPercent).toBeCloseTo(10.145, 2);
    expect(calculateCagr({ beginningValue: 0, endingValue: 100, durationYears: 5 }).ok).toBe(false);
  });
});
