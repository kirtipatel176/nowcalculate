import { describe, expect, it } from "vitest";
import { convertUnitValue } from "@/calculators/converters/unit-converter";
import { calculateAttendance } from "@/calculators/education/attendance";
import { calculateElectricityBill } from "@/calculators/energy/electricity-bill";
import { calculateEmiAdvanced } from "@/calculators/finance/emi/engine";
import { calculateMortgage } from "@/calculators/finance/mortgage";
import { calculateSimpleInterest } from "@/calculators/finance/simple-interest";
import { calculatePace } from "@/calculators/fitness/pace";
import { calculateBmiMetric } from "@/calculators/health/bmi";
import { calculateCagr } from "@/calculators/investment/cagr";
import { calculateCompoundInterestAdvanced } from "@/calculators/investment/compound-interest/engine";
import { calculateTargetAverageShares } from "@/calculators/investment/stock-average";
import { applyBinaryOperation } from "@/calculators/mathematics/basic/engine";
import { calculateFractionBinary } from "@/calculators/mathematics/fraction";
import { evaluateScientificExpression } from "@/calculators/mathematics/scientific";
import { calculateStandardDeviation } from "@/calculators/statistics/standard-deviation";
import { calculateGst } from "@/calculators/tax/gst";
import { calculateIndiaIncomeTax } from "@/calculators/tax/india-income-tax";
import { FinDecimal } from "@/lib/calculation/decimal";

describe("Independent Reference & Boundary Verification", () => {
  it("verifies exact NIST/SI/IEC unit converter constants across all 8 converter pairs", () => {
    // 1 international avoirdupois pound = 0.45359237 kg => 100 kg = 220.46226218487757... lbs
    const kg = convertUnitValue({
      pairSlug: "kg-to-lbs",
      rawValue: 100,
      fromUnitId: "kg",
      toUnitId: "lbs",
      precision: 6,
    });
    expect(kg.ok && kg.data.formatted).toBe("220.462262");

    // 1 inch = 2.54 cm => 25.4 cm = 10 in
    const cm = convertUnitValue({
      pairSlug: "cm-to-inches",
      rawValue: 25.4,
      fromUnitId: "cm",
      toUnitId: "in",
    });
    expect(cm.ok && cm.data.value).toBeCloseTo(10, 12);

    // Freezing point 0 C = 32 F; boiling 100 C = 212 F
    const cToF = convertUnitValue({
      pairSlug: "celsius-to-fahrenheit",
      rawValue: 100,
      fromUnitId: "c",
      toUnitId: "f",
    });
    expect(cToF.ok && cToF.data.value).toBeCloseTo(212, 12);

    // 1 international foot = 0.3048 m => 100 ft = 30.48 m
    const ftToM = convertUnitValue({
      pairSlug: "feet-to-meters",
      rawValue: 100,
      fromUnitId: "ft",
      toUnitId: "m",
    });
    expect(ftToM.ok && ftToM.data.value).toBeCloseTo(30.48, 12);

    // US liquid gallon = 3.785411784 L vs UK Imperial gallon = 4.54609 L
    const usGal = convertUnitValue({
      pairSlug: "liters-to-gallons",
      rawValue: 3.785411784,
      fromUnitId: "l",
      toUnitId: "us-gal",
    });
    const ukGal = convertUnitValue({
      pairSlug: "liters-to-gallons",
      rawValue: 4.54609,
      fromUnitId: "l",
      toUnitId: "imp-gal",
    });
    expect(usGal.ok && usGal.data.value).toBeCloseTo(1, 12);
    expect(ukGal.ok && ukGal.data.value).toBeCloseTo(1, 12);

    // 1 international mile = 1.609344 km
    const mi = convertUnitValue({
      pairSlug: "km-to-miles",
      rawValue: 1.609344,
      fromUnitId: "km",
      toUnitId: "mi",
    });
    expect(mi.ok && mi.data.value).toBeCloseTo(1, 12);

    // SI decimal 1000 MB = 1 GB; IEC binary 1024 MiB = 1 GiB
    const mbGb = convertUnitValue({
      pairSlug: "mb-to-gb",
      rawValue: 1000,
      fromUnitId: "mb",
      toUnitId: "gb",
    });
    const mibGib = convertUnitValue({
      pairSlug: "mb-to-gb",
      rawValue: 1024,
      fromUnitId: "mib",
      toUnitId: "gib",
    });
    expect(mbGb.ok && mbGb.data.value).toBeCloseTo(1, 12);
    expect(mibGib.ok && mibGib.data.value).toBeCloseTo(1, 12);

    // 1.5 hr = 90 min
    const hrMin = convertUnitValue({
      pairSlug: "hours-to-minutes",
      rawValue: 1.5,
      fromUnitId: "hr",
      toUnitId: "min",
    });
    expect(hrMin.ok && hrMin.data.value).toBeCloseTo(90, 12);
  });

  it("verifies independent textbook financial & math equations", () => {
    // Textbook EMI: P=100,000, r=1%/month (12% p.a.), n=12 => 100000 * 0.01 * 1.01^12 / (1.01^12 - 1) = 8884.88
    const emi = calculateEmiAdvanced({
      loanAmount: 100_000,
      annualRatePercent: 12,
      tenureValue: 1,
      tenureUnit: "years",
      calculationMode: "reducing-balance",
    });
    expect(emi.ok && emi.data.monthlyEmi).toBeCloseTo(8884.88, 2);

    // Compound interest exact closed form: 10,000 * (1 + 0.08/4)^(4*5) = 14,859.47
    const ci = calculateCompoundInterestAdvanced({
      initialInvestment: 10_000,
      contributionAmount: 0,
      contributionFrequency: "monthly",
      contributionTiming: "end",
      annualRatePercent: 8,
      durationYears: 5,
      compoundingFrequency: "quarterly",
    });
    expect(ci.ok && ci.data.finalValue).toBeCloseTo(14859.47, 2);

    // Mortgage P&I: $320,000 at 6.5% for 30 years (360 mo) = $2,022.62 P&I + $400 tax + $120 ins = $2,542.62
    const mort = calculateMortgage({
      homePrice: 400_000,
      downPaymentMode: "amount",
      downPaymentValue: 80_000,
      annualRatePercent: 6.5,
      termYears: 30,
      paymentFrequency: "monthly",
      annualPropertyTax: 4800,
      annualHomeInsurance: 1440,
      monthlyHoa: 0,
      monthlyPmi: 0,
      extraPaymentPerPeriod: 0,
      currency: "USD",
    });
    expect(mort.ok && mort.data.principalAndInterest).toBeCloseTo(2022.62, 2);
    expect(mort.ok && mort.data.totalHousingPayment).toBeCloseTo(2542.62, 2);

    // CAGR: 100 -> 200 in 5 years = 2^(1/5) - 1 = 14.8698355%
    const cagr = calculateCagr({ beginningValue: 100, endingValue: 200, durationYears: 5 });
    expect(cagr.ok && cagr.data.cagrPercent).toBeCloseTo(14.8698355, 5);

    // Exact decimal arithmetic: 0.1 + 0.2 = 0.3
    const dec = applyBinaryOperation(new FinDecimal("0.1"), "+", new FinDecimal("0.2"));
    expect(dec.ok && dec.data.formatted).toBe("0.3");

    // Exact fraction: 1/3 + 1/6 = 1/2
    const frac = calculateFractionBinary(
      { numerator: BigInt(1), denominator: BigInt(3) },
      { numerator: BigInt(1), denominator: BigInt(6) },
      "add"
    );
    expect(frac.ok && frac.data.improperText).toBe("1/2");

    // Textbook population SD of [2, 4, 4, 4, 5, 5, 7, 9] = 2.0, mean = 5.0
    const sd = calculateStandardDeviation([2, 4, 4, 4, 5, 5, 7, 9], "population");
    expect(sd.ok && sd.data.mean).toBeCloseTo(5, 10);
    expect(sd.ok && sd.data.standardDeviation).toBeCloseTo(2, 10);
  });

  it("verifies tax, health, energy, pace, and attendance rules and rejects NaN/Infinity/div-by-zero", () => {
    // India Income Tax FY 2025-26 New Regime: Salaried ₹12,75,000 => ₹75k std ded => ₹12,00,000 taxable => 0 tax after Sec 87A
    const itaxZero = calculateIndiaIncomeTax({
      financialYear: "2025-26",
      regime: "new",
      ageCategory: "below-60",
      isSalaried: true,
      grossSalaryAndIncome: 1_275_000,
      eligibleDeductions: 0,
      taxAlreadyPaid: 0,
    });
    expect(itaxZero.ok && itaxZero.data.totalEstimatedTax).toBe(0);

    // GST reverse extraction: ₹11,800 inclusive at 18% => base ₹10,000, GST ₹1,800 (CGST ₹900 + SGST ₹900)
    const gst = calculateGst({
      mode: "remove",
      amount: 11_800,
      ratePercent: 18,
      supplyType: "intra-state",
    });
    expect(gst.ok && gst.data.baseAmount).toBeCloseTo(10_000, 6);
    expect(gst.ok && gst.data.cgstAmount).toBeCloseTo(900, 6);

    // BMI adult age guard (<20 rejected) + metric calculation 70 kg / 1.75^2 = 22.86
    expect(calculateBmiMetric(70, 175, 19).ok).toBe(false);
    const bmi = calculateBmiMetric(70, 175, 25);
    expect(bmi.ok && bmi.data.bmi).toBeCloseTo(22.86, 2);

    // Attendance: 28/40 attended, 75% target => need 8 consecutive classes: (28+8)/(40+8) = 36/48 = 75%
    const att = calculateAttendance({ totalClasses: 40, classesAttended: 28, requiredPercent: 75 });
    expect(att.valid && att.classesNeeded).toBe(8);

    // NaN / Infinity / div-by-zero safety guards
    expect(
      calculateSimpleInterest({
        solveFor: "interest",
        principal: Number.NaN,
        annualRatePercent: 5,
        durationValue: 2,
        durationUnit: "years",
        interestAmount: 0,
      }).ok
    ).toBe(false);
    expect(
      calculateSimpleInterest({
        solveFor: "rate",
        principal: 0,
        annualRatePercent: 0,
        durationValue: 2,
        durationUnit: "years",
        interestAmount: 100,
      }).ok
    ).toBe(false);
    expect(evaluateScientificExpression("1/0", "deg").ok).toBe(false);
    expect(
      calculateTargetAverageShares({
        currentShares: Number.NaN,
        currentTotalCost: 1000,
        targetAveragePrice: 40,
        newBuyPricePerShare: 30,
      }).achievable
    ).toBe(false);
    expect(
      calculatePace({
        mode: "find-pace",
        distance: 0,
        distanceUnit: "km",
        hours: 0,
        minutes: 0,
        seconds: 0,
        paceMinutes: 0,
        paceSeconds: 0,
        paceUnit: "km",
      }).speedKmh
    ).toBe(0);
    expect(
      calculateElectricityBill({
        mode: "meter",
        appliances: [],
        previousReading: 500,
        currentReading: 400,
        totalUnits: 0,
        billingDays: 0,
        ratePerKwh: Number.NaN,
        fixedCharges: 0,
        taxPercent: 0,
      }).estimatedBill
    ).toBe(0);
  });
});
