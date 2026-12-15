import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { calculateEmiAdvanced } from "@/calculators/finance/emi/engine";
import type { EmiCalculatorInput } from "@/calculators/finance/emi/types";
import { calculateLoanAdvanced } from "@/calculators/finance/loan/engine";
import { calculateCompoundInterestAdvanced } from "@/calculators/investment/compound-interest/engine";
import { formatCurrencyAmount, formatCurrencyCompact } from "@/lib/calculation/currency";
import { parseStrictNumericInput } from "@/lib/calculation/validation";
import golden from "../fixtures/financial-reference.json";

describe("Layer 3: Golden reference fixtures (EMI & Compound Interest)", () => {
  it("matches all EMI golden cases within tolerance", () => {
    for (const c of golden.emiGoldenCases) {
      const res = calculateEmiAdvanced(c.input as EmiCalculatorInput);
      expect(res.ok, c.name).toBe(true);
      if (!res.ok) continue;
      expect(Math.abs(res.data.monthlyEmi - c.expectedMonthlyEmi)).toBeLessThanOrEqual(c.tolerance);
      if (c.expectedTotalInterest !== undefined) {
        expect(res.data.totalInterest).toBe(c.expectedTotalInterest);
      }
      // Final balance must settle cleanly to 0
      const lastRow = res.data.monthlySchedule[res.data.monthlySchedule.length - 1];
      expect(lastRow.closingBalance).toBe(0);
    }
  });

  it("matches all Compound Interest golden cases within tolerance", () => {
    for (const c of golden.compoundGoldenCases) {
      const res = calculateCompoundInterestAdvanced(c.input as never);
      expect(res.ok, c.name).toBe(true);
      if (!res.ok) continue;
      expect(Math.abs(res.data.finalValue - c.expectedFinalValue)).toBeLessThanOrEqual(c.tolerance);
    }
  });
});

describe("EMI advanced features, flat-rate, fees, prepayments & boundaries", () => {
  it("handles down payment, upfront vs financed fees, and JPY/KWD minor units", () => {
    const upfront = calculateEmiAdvanced({
      loanAmount: 200000,
      downPayment: 50000,
      annualRatePercent: 8,
      tenureValue: 5,
      tenureUnit: "years",
      processingFeeType: "percent",
      processingFeeValue: 2,
      feeTreatment: "upfront",
      currency: "USD",
    });
    expect(upfront.ok).toBe(true);
    if (upfront.ok) {
      expect(upfront.data.netPrincipal).toBe(150000);
      expect(upfront.data.financedPrincipal).toBe(150000);
      expect(upfront.data.upfrontFees).toBe(3000);
      expect(upfront.data.financedFees).toBe(0);
    }

    const financed = calculateEmiAdvanced({
      loanAmount: 200000,
      downPayment: 50000,
      annualRatePercent: 8,
      tenureValue: 5,
      tenureUnit: "years",
      processingFeeType: "percent",
      processingFeeValue: 2,
      feeTreatment: "financed",
      currency: "KWD",
    });
    expect(financed.ok).toBe(true);
    if (financed.ok) {
      expect(financed.data.financedPrincipal).toBe(153000);
      expect(financed.data.financedFees).toBe(3000);
    }
  });

  it("handles flat-rate mode, extra monthly, one-time, and annual prepayments", () => {
    const flat = calculateEmiAdvanced({
      loanAmount: 100000,
      annualRatePercent: 10,
      tenureValue: 24,
      calculationMode: "flat-rate",
    });
    expect(flat.ok).toBe(true);
    if (flat.ok) {
      expect(flat.data.totalInterest).toBe(20000);
      expect(flat.data.monthlyEmi).toBe(5000);
    }

    const reduceTenure = calculateEmiAdvanced({
      loanAmount: 200000,
      annualRatePercent: 9,
      tenureValue: 60,
      extraMonthlyPayment: 1000,
      oneTimePrepaymentAmount: 10000,
      oneTimePrepaymentMonth: 6,
      recurringAnnualPrepayment: 5000,
      prepaymentStrategy: "reduce-tenure",
    });
    expect(reduceTenure.ok).toBe(true);
    if (reduceTenure.ok) {
      expect(reduceTenure.data.monthsSaved).toBeGreaterThan(0);
      expect(reduceTenure.data.interestSaved).toBeGreaterThan(0);
      expect(
        reduceTenure.data.monthlySchedule[reduceTenure.data.monthlySchedule.length - 1]
          .closingBalance
      ).toBe(0);
    }

    const reduceEmi = calculateEmiAdvanced({
      loanAmount: 200000,
      annualRatePercent: 9,
      tenureValue: 60,
      oneTimePrepaymentAmount: 25000,
      oneTimePrepaymentMonth: 6,
      prepaymentStrategy: "reduce-emi",
    });
    expect(reduceEmi.ok).toBe(true);
    if (reduceEmi.ok) {
      expect(reduceEmi.data.revisedEmi).not.toBeNull();
      expect(reduceEmi.data.revisedEmi!).toBeLessThan(reduceEmi.data.monthlyEmi);
    }
  });

  it("handles tiny positive rates and rejects invalid inputs", () => {
    const tiny = calculateEmiAdvanced({
      loanAmount: 100000,
      annualRatePercent: 0.0001,
      tenureValue: 12,
    });
    expect(tiny.ok).toBe(true);
    if (tiny.ok) {
      expect(tiny.data.monthlyEmi).toBeGreaterThan(8333.3);
    }

    expect(
      calculateEmiAdvanced({
        loanAmount: 100000,
        downPayment: 100000,
        annualRatePercent: 8,
        tenureValue: 12,
      }).ok
    ).toBe(false);
  });
});

describe("Loan calculator 5 modes, rate conversion & root-finding solvers", () => {
  it("computes interest-only, balloon, single-payment, and flat-rate modes", () => {
    const io = calculateLoanAdvanced({
      mode: "interest-only",
      principal: 100000,
      annualRatePercent: 12,
      durationYears: 1,
      paymentFrequency: "monthly",
    });
    expect(io.ok).toBe(true);
    if (io.ok) {
      expect(io.data.scheduledPayment).toBe(1000);
      expect(io.data.balloonPayment).toBe(100000);
      expect(io.data.totalInterest).toBe(12000);
    }

    const balloon = calculateLoanAdvanced({
      mode: "balloon",
      principal: 100000,
      annualRatePercent: 0,
      durationYears: 1,
      paymentFrequency: "monthly",
      balloonAmount: 40000,
    });
    expect(balloon.ok).toBe(true);
    if (balloon.ok) {
      expect(balloon.data.scheduledPayment).toBe(5000);
      expect(balloon.data.balloonPayment).toBe(40000);
    }

    const single = calculateLoanAdvanced({
      mode: "single-payment",
      principal: 10000,
      annualRatePercent: 10,
      durationYears: 2,
      paymentFrequency: "annual",
      compoundingPerYear: 1,
    });
    expect(single.ok).toBe(true);
    if (single.ok) {
      expect(single.data.scheduledPayment).toBe(12100);
    }
  });

  it("solves for principal, duration, and implied interest rate, rejecting insufficient payment", () => {
    const solveP = calculateLoanAdvanced({
      mode: "amortizing",
      solveFor: "principal",
      principal: 100000,
      targetPayment: 8884.88,
      annualRatePercent: 12,
      durationYears: 1,
      paymentFrequency: "monthly",
    });
    expect(solveP.ok).toBe(true);
    if (solveP.ok) {
      expect(solveP.data.financedPrincipal).toBeCloseTo(100000, 0);
    }

    const solveDur = calculateLoanAdvanced({
      mode: "amortizing",
      solveFor: "duration",
      principal: 100000,
      targetPayment: 8884.88,
      annualRatePercent: 12,
      durationYears: 1,
      paymentFrequency: "monthly",
    });
    expect(solveDur.ok).toBe(true);
    if (solveDur.ok) {
      expect(solveDur.data.totalPeriods).toBe(12);
    }

    const solveRate = calculateLoanAdvanced({
      mode: "amortizing",
      solveFor: "interest-rate",
      principal: 100000,
      targetPayment: 8884.88,
      annualRatePercent: 12,
      durationYears: 1,
      paymentFrequency: "monthly",
    });
    expect(solveRate.ok).toBe(true);
    if (solveRate.ok) {
      expect(solveRate.data.nominalRatePercent).toBeCloseTo(12, 1);
    }

    // Insufficient payment -> reject negative amortization
    const badDur = calculateLoanAdvanced({
      mode: "amortizing",
      solveFor: "duration",
      principal: 100000,
      targetPayment: 500,
      annualRatePercent: 12,
      durationYears: 1,
      paymentFrequency: "monthly",
    });
    expect(badDur.ok).toBe(false);
    if (!badDur.ok) {
      expect(badDur.error.code).toBe("NEGATIVE_AMORTIZATION");
    }
  });

  it("converts differing compounding and payment frequencies accurately", () => {
    const q = calculateLoanAdvanced({
      mode: "amortizing",
      principal: 100000,
      annualRatePercent: 12,
      rateConvention: "nominal",
      compoundingPerYear: 12,
      paymentFrequency: "quarterly",
      durationYears: 2,
    });
    expect(q.ok).toBe(true);
    if (q.ok) {
      // EAR of 12% compounded monthly is ~12.6825%
      expect(q.data.effectiveAnnualRatePercent).toBeCloseTo(12.6825, 2);
    }
  });
});

describe("Compound Interest advanced features & validation", () => {
  it("supports continuous compounding, beginning timing, fees, inflation, withdrawals & target", () => {
    const cont = calculateCompoundInterestAdvanced({
      initialInvestment: 10000,
      annualRatePercent: 5,
      durationYears: 10,
      compoundingFrequency: "continuous",
    });
    expect(cont.ok).toBe(true);
    if (cont.ok) {
      expect(cont.data.finalValue).toBeCloseTo(10000 * Math.exp(0.5), 1);
    }

    const full = calculateCompoundInterestAdvanced({
      initialInvestment: 10000,
      annualRatePercent: 8,
      durationYears: 10,
      compoundingFrequency: "monthly",
      contributionAmount: 500,
      contributionFrequency: "monthly",
      contributionTiming: "beginning",
      annualContributionIncreasePercent: 5,
      oneTimeAdditionAmount: 2000,
      oneTimeAdditionYear: 2,
      annualManagementFeePercent: 1,
      inflationRatePercent: 3,
      annualWithdrawalAmount: 500,
      targetAmount: 50000,
    });
    expect(full.ok).toBe(true);
    if (full.ok) {
      expect(full.data.inflationAdjustedValue).toBeLessThan(full.data.finalValue);
      expect(full.data.totalFees).toBeGreaterThan(0);
      expect(full.data.totalWithdrawals).toBeGreaterThan(0);
      expect(full.data.targetAchievementYears).not.toBeNull();
    }
  });

  it("validates strict numeric inputs without silent clamping", () => {
    expect(parseStrictNumericInput("", { label: "Amount" }).valid).toBe(false);
    expect(parseStrictNumericInput("Infinity", { label: "Amount" }).valid).toBe(false);
    expect(parseStrictNumericInput("-5", { label: "Amount", allowNegative: false }).valid).toBe(
      false
    );
    expect(parseStrictNumericInput("1,250.50", { label: "Amount" })).toEqual({
      valid: true,
      value: 1250.5,
    });
    expect(formatCurrencyAmount(1234.5, "JPY")).toBe("¥1,235");
    expect(formatCurrencyCompact(1500000, "USD")).toContain("$");
  });
});

describe("Layer 5: Property-based mathematical invariants (seed: 424242)", () => {
  it("verifies EMI invariants across randomized valid loans", { timeout: 30000 }, () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 2000000 }),
        fc.integer({ min: 0, max: 240 }),
        fc.integer({ min: 1, max: 120 }),
        (principal, rateTenths, months) => {
          const annualRatePercent = rateTenths / 10;
          const res = calculateEmiAdvanced({
            loanAmount: principal,
            annualRatePercent,
            tenureValue: months,
            tenureUnit: "months",
          });
          if (!res.ok) return false;
          const last = res.data.monthlySchedule[res.data.monthlySchedule.length - 1];
          // Final balance == 0
          if (last.closingBalance !== 0) return false;
          // Zero rate -> zero interest
          if (annualRatePercent === 0 && res.data.totalInterest !== 0) return false;
          // Total scheduled repayment ≈ principal + interest
          const diff = Math.abs(
            res.data.totalScheduledRepayment - (principal + res.data.totalInterest)
          );
          return diff <= 0.1;
        }
      ),
      { seed: 424242, numRuns: 20 }
    );
  });

  it(
    "verifies Compound Interest invariants across randomized valid inputs",
    { timeout: 30000 },
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 500000 }),
          fc.integer({ min: 0, max: 200 }),
          fc.integer({ min: 1, max: 15 }),
          fc.integer({ min: 0, max: 5000 }),
          (initial, rateTenths, years, monthlyContrib) => {
            const annualRatePercent = rateTenths / 10;
            const endRes = calculateCompoundInterestAdvanced({
              initialInvestment: initial,
              annualRatePercent,
              durationYears: years,
              compoundingFrequency: "monthly",
              contributionAmount: monthlyContrib,
              contributionFrequency: "monthly",
              contributionTiming: "end",
              inflationRatePercent: 3,
            });
            const begRes = calculateCompoundInterestAdvanced({
              initialInvestment: initial,
              annualRatePercent,
              durationYears: years,
              compoundingFrequency: "monthly",
              contributionAmount: monthlyContrib,
              contributionFrequency: "monthly",
              contributionTiming: "beginning",
              inflationRatePercent: 3,
            });
            if (!endRes.ok || !begRes.ok) return false;
            if (begRes.data.finalValue < endRes.data.finalValue) return false;
            if (endRes.data.inflationAdjustedValue > endRes.data.finalValue) return false;
            if (annualRatePercent === 0 && endRes.data.netGrowth !== 0) return false;
            return true;
          }
        ),
        { seed: 424242, numRuns: 20 }
      );
    }
  );
});

describe("Section 35: Independent Reference Cases & New Engine Features", () => {
  it("matches all EMI Section 35 reference cases", () => {
    const cases: Array<{
      loanAmount: number;
      annualRatePercent: number;
      months: number;
      mode: "reducing-balance" | "flat-rate";
      expectedEmi: number;
    }> = [
      {
        loanAmount: 1000000,
        annualRatePercent: 10,
        months: 60,
        mode: "reducing-balance",
        expectedEmi: 21247.04,
      },
      {
        loanAmount: 1000000,
        annualRatePercent: 10,
        months: 60,
        mode: "flat-rate",
        expectedEmi: 25000.0,
      },
      {
        loanAmount: 120000,
        annualRatePercent: 0,
        months: 12,
        mode: "reducing-balance",
        expectedEmi: 10000.0,
      },
      {
        loanAmount: 120000,
        annualRatePercent: 0,
        months: 12,
        mode: "flat-rate",
        expectedEmi: 10000.0,
      },
      {
        loanAmount: 100000,
        annualRatePercent: 12,
        months: 12,
        mode: "reducing-balance",
        expectedEmi: 8884.88,
      },
      {
        loanAmount: 100000,
        annualRatePercent: 12,
        months: 12,
        mode: "flat-rate",
        expectedEmi: 9333.33,
      },
    ];

    for (const c of cases) {
      const res = calculateEmiAdvanced({
        loanAmount: c.loanAmount,
        annualRatePercent: c.annualRatePercent,
        tenureValue: c.months,
        tenureUnit: "months",
        calculationMode: c.mode,
        currency: "INR",
      });
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.data.monthlyEmi).toBeCloseTo(c.expectedEmi, 2);
        expect(res.data.monthlySchedule[res.data.monthlySchedule.length - 1].closingBalance).toBe(
          0
        );
      }
    }
  });

  it("supports EMI variable rate changes and automatic method comparison", () => {
    const res = calculateEmiAdvanced({
      loanAmount: 1000000,
      annualRatePercent: 10,
      tenureValue: 60,
      tenureUnit: "months",
      interestRateType: "variable",
      rateChanges: [{ effectiveMonth: 13, annualRatePercent: 12 }],
      currency: "INR",
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.revisedEmi).not.toBeNull();
      expect(res.data.revisedEmi!).toBeGreaterThan(res.data.monthlyEmi);
      expect(res.data.comparison.reducingMonthlyEmi).toBe(21247.04);
      expect(res.data.comparison.flatMonthlyEmi).toBe(25000);
      expect(res.data.comparison.flatActualYearlyRatePercent).toBeGreaterThan(18);
      expect(res.data.monthlySchedule[res.data.monthlySchedule.length - 1].closingBalance).toBe(0);
    }
  });

  it("matches all Compound Interest Section 35 reference cases", () => {
    const cases = [
      {
        initialInvestment: 100000,
        annualRatePercent: 10,
        durationYears: 2,
        compoundingFrequency: "annual" as const,
        expected: 121000.0,
      },
      {
        initialInvestment: 100000,
        annualRatePercent: 12,
        durationYears: 1,
        compoundingFrequency: "monthly" as const,
        expected: 112682.5,
      },
      {
        initialInvestment: 100000,
        annualRatePercent: 0,
        durationYears: 5,
        compoundingFrequency: "annual" as const,
        expected: 100000.0,
      },
      {
        initialInvestment: 100000,
        annualRatePercent: -10,
        durationYears: 2,
        compoundingFrequency: "annual" as const,
        expected: 81000.0,
      },
    ];
    for (const c of cases) {
      const res = calculateCompoundInterestAdvanced({
        ...c,
        currency: "INR",
      });
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.data.finalValue).toBeCloseTo(c.expected, 2);
      }
    }

    const regularZero = calculateCompoundInterestAdvanced({
      initialInvestment: 100000,
      contributionAmount: 5000,
      contributionFrequency: "monthly",
      annualRatePercent: 0,
      durationYears: 1,
      compoundingFrequency: "monthly",
      currency: "INR",
    });
    expect(regularZero.ok).toBe(true);
    if (regularZero.ok) {
      expect(regularZero.data.finalValue).toBe(160000);
      expect(regularZero.data.monthlySchedule).toHaveLength(12);
    }
  });

  it("supports Compound Interest semiannual contributions, fixed annual increase, and withdrawal cap warning", () => {
    const res = calculateCompoundInterestAdvanced({
      initialInvestment: 50000,
      contributionAmount: 10000,
      contributionFrequency: "semiannual",
      annualContributionIncreaseType: "fixed",
      annualContributionIncreaseAmount: 2000,
      annualRatePercent: 8,
      durationYears: 3,
      annualWithdrawalAmount: 100000,
      currency: "INR",
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.withdrawalExceededBalance).toBe(true);
      expect(res.data.finalValue).toBeGreaterThanOrEqual(0);
      expect(res.data.monthlySchedule).toHaveLength(36);
    }
  });

  it("matches all Loan Section 35 reference cases and new frequencies/methods", () => {
    const regular = calculateLoanAdvanced({
      principal: 500000,
      annualRatePercent: 12,
      durationYears: 3,
      mode: "amortizing",
      currency: "INR",
    });
    expect(regular.ok).toBe(true);
    if (regular.ok) {
      expect(regular.data.scheduledPayment).toBeCloseTo(16607.15, 2);
    }

    const zero = calculateLoanAdvanced({
      principal: 120000,
      annualRatePercent: 0,
      durationYears: 1,
      mode: "amortizing",
      currency: "INR",
    });
    expect(zero.ok).toBe(true);
    if (zero.ok) {
      expect(zero.data.scheduledPayment).toBe(10000);
    }

    const io = calculateLoanAdvanced({
      principal: 100000,
      annualRatePercent: 12,
      durationYears: 1,
      mode: "interest-only",
      interestOnlyAfterward: "balloon",
      currency: "INR",
    });
    expect(io.ok).toBe(true);
    if (io.ok) {
      expect(io.data.scheduledPayment).toBe(1000);
    }

    const balloon = calculateLoanAdvanced({
      principal: 100000,
      annualRatePercent: 0,
      durationYears: 1,
      mode: "balloon",
      balloonAmount: 40000,
      currency: "INR",
    });
    expect(balloon.ok).toBe(true);
    if (balloon.ok) {
      expect(balloon.data.scheduledPayment).toBe(5000);
      expect(balloon.data.balloonPayment).toBe(40000);
    }

    // Weekly and Biweekly frequencies
    const weekly = calculateLoanAdvanced({
      principal: 100000,
      annualRatePercent: 10,
      durationYears: 1,
      paymentFrequency: "weekly",
      currency: "INR",
    });
    expect(weekly.ok).toBe(true);
    if (weekly.ok) {
      expect(weekly.data.totalPeriods).toBe(52);
    }

    const biweekly = calculateLoanAdvanced({
      principal: 100000,
      annualRatePercent: 10,
      durationYears: 1,
      paymentFrequency: "biweekly",
      currency: "INR",
    });
    expect(biweekly.ok).toBe(true);
    if (biweekly.ok) {
      expect(biweekly.data.totalPeriods).toBe(26);
    }

    // Single-payment simple interest: P * (1 + R * T) = 100000 * (1 + 0.1 * 2) = 120000
    const singleSimple = calculateLoanAdvanced({
      principal: 100000,
      annualRatePercent: 10,
      durationYears: 2,
      mode: "single-payment",
      singlePaymentInterestMethod: "simple",
      currency: "INR",
    });
    expect(singleSimple.ok).toBe(true);
    if (singleSimple.ok) {
      expect(singleSimple.data.scheduledPayment).toBe(120000);
    }
  });
});
