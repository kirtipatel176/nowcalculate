import { describe, expect, it } from "vitest";
import { calculateEmiAdvanced } from "@/calculators/finance/emi/engine";
import { calculateLoanAdvanced } from "@/calculators/finance/loan/engine";
import { calculateCompoundInterestAdvanced } from "@/calculators/investment/compound-interest/engine";
import { formatHandheldDisplay } from "@/calculators/mathematics/basic/engine";
import {
  getBasicDisplayString,
  INITIAL_BASIC_STATE,
  reduceBasicCalcState,
} from "@/calculators/mathematics/basic/state-machine";
import { evaluateScientific } from "@/calculators/mathematics/scientific/engine";
import { formatCurrencyAmount, formatCurrencyCompact } from "@/lib/calculation/currency";
import {
  advanceByCompoundingSteps,
  advanceByFrequency,
  parseStrictIsoDate,
} from "@/lib/calculation/date-utils";
import { FinDecimal, formatPlainDecimal } from "@/lib/calculation/decimal";
import {
  continuousToPeriodicRate,
  earToPeriodicRate,
  nominalToPeriodicRate,
} from "@/lib/calculation/interest-rate";
import { currencyEpsilon, roundDecimal } from "@/lib/calculation/rounding";
import { parseStrictNumericInput } from "@/lib/calculation/validation";

describe("Comprehensive branch & edge-case coverage for all 5 target engines", () => {
  it("covers EMI schema errors, flat-rate rounding, and fee bounds", () => {
    expect(
      calculateEmiAdvanced({
        loanAmount: 100000,
        annualRatePercent: 10,
        tenureValue: 601,
      }).ok
    ).toBe(false);
    expect(
      calculateEmiAdvanced({
        loanAmount: 100000,
        annualRatePercent: 10,
        tenureValue: 12,
        startDate: "invalid",
      }).ok
    ).toBe(false);
    expect(
      calculateEmiAdvanced({
        loanAmount: 100000,
        annualRatePercent: 10,
        tenureValue: 12,
        firstPaymentDate: "invalid",
      }).ok
    ).toBe(false);
    expect(
      calculateEmiAdvanced({
        loanAmount: 100000,
        annualRatePercent: 10,
        tenureValue: 12,
        processingFeeType: "percent",
        processingFeeValue: 60,
      }).ok
    ).toBe(false);

    // Flat-rate with prepayments
    const flatPrepay = calculateEmiAdvanced({
      loanAmount: 120000,
      annualRatePercent: 10,
      tenureValue: 1,
      tenureUnit: "years",
      calculationMode: "flat-rate",
      extraMonthlyPayment: 500,
    });
    expect(flatPrepay.ok).toBe(true);
  });

  it("covers Loan calculator all frequency, EAR, balloon positive-rate, IO-phase & error branches", () => {
    const balloonPos = calculateLoanAdvanced({
      mode: "balloon",
      principal: 200000,
      annualRatePercent: 6,
      durationYears: 5,
      paymentFrequency: "quarterly",
      compoundingPerYear: 4,
      balloonAmount: 50000,
      extraPaymentPerPeriod: 500,
    });
    expect(balloonPos.ok).toBe(true);
    if (balloonPos.ok) {
      expect(balloonPos.data.schedule[balloonPos.data.schedule.length - 1].closingBalance).toBe(0);
    }

    const ioPhase = calculateLoanAdvanced({
      mode: "amortizing",
      principal: 100000,
      annualRatePercent: 8,
      rateConvention: "effective",
      durationYears: 2,
      paymentFrequency: "semiannual",
      interestOnlyPeriods: 1,
      originationFee: 500,
      processingFee: 250,
      feeTreatment: "financed",
    });
    expect(ioPhase.ok).toBe(true);

    const flatAnnual = calculateLoanAdvanced({
      mode: "flat-rate",
      principal: 50000,
      annualRatePercent: 9,
      durationYears: 3,
      paymentFrequency: "annual",
    });
    expect(flatAnnual.ok).toBe(true);

    // Zero-rate duration & implied-rate non-convergence guards
    const zeroDur = calculateLoanAdvanced({
      mode: "amortizing",
      solveFor: "duration",
      principal: 12000,
      annualRatePercent: 0,
      durationYears: 1,
      targetPayment: 1000,
    });
    expect(zeroDur.ok && zeroDur.data.totalPeriods).toBe(12);

    const negRateSolve = calculateLoanAdvanced({
      mode: "amortizing",
      solveFor: "interest-rate",
      principal: 100000,
      annualRatePercent: 5,
      durationYears: 1,
      targetPayment: 1000,
    });
    expect(negRateSolve.ok).toBe(false);

    const hugeRateSolve = calculateLoanAdvanced({
      mode: "amortizing",
      solveFor: "interest-rate",
      principal: 100000,
      annualRatePercent: 5,
      durationYears: 1,
      targetPayment: 90000,
    });
    expect(hugeRateSolve.ok).toBe(false);

    // Schema guard tests
    expect(
      calculateLoanAdvanced({
        mode: "balloon",
        principal: 100000,
        annualRatePercent: 5,
        durationYears: 1,
        balloonAmount: 100000,
      }).ok
    ).toBe(false);
    expect(
      calculateLoanAdvanced({
        mode: "amortizing",
        solveFor: "principal",
        principal: 100000,
        annualRatePercent: 5,
        durationYears: 1,
      }).ok
    ).toBe(false);
  });

  it("covers Compound Interest all frequencies, duration=0, fractional years & quarterly/annual contrib", () => {
    const zeroDur = calculateCompoundInterestAdvanced({
      initialInvestment: 5000,
      annualRatePercent: 8,
      durationYears: 0,
      targetAmount: 4000,
    });
    expect(zeroDur.ok && zeroDur.data.finalValue).toBe(5000);
    expect(zeroDur.ok && zeroDur.data.targetAchievementYears).toBe(0);

    for (const freq of ["daily", "weekly", "semiannual"] as const) {
      const res = calculateCompoundInterestAdvanced({
        initialInvestment: 10000,
        annualRatePercent: 6,
        durationYears: 2.5,
        compoundingFrequency: freq,
        contributionAmount: 100,
        contributionFrequency: freq === "daily" ? "quarterly" : "annual",
      });
      expect(res.ok).toBe(true);
    }
  });

  it("covers Basic state machine dot, backspace, operator swap, error recovery & display", () => {
    let s = INITIAL_BASIC_STATE;
    s = reduceBasicCalcState(s, { type: "dot" });
    expect(s.currentEntry).toBe("0.");
    expect(getBasicDisplayString(s)).toBe("0.");
    s = reduceBasicCalcState(s, { type: "dot" }); // duplicate dot ignored
    s = reduceBasicCalcState(s, { type: "digit", digit: "5" });
    s = reduceBasicCalcState(s, { type: "sign" });
    expect(s.currentEntry).toBe("-0.5");
    s = reduceBasicCalcState(s, { type: "backspace" });
    s = reduceBasicCalcState(s, { type: "backspace" });
    s = reduceBasicCalcState(s, { type: "backspace" });
    expect(s.currentEntry).toBe("0");

    // Operator swap
    s = reduceBasicCalcState(s, { type: "digit", digit: "8" });
    s = reduceBasicCalcState(s, { type: "operator", operator: "+" });
    s = reduceBasicCalcState(s, { type: "operator", operator: "*" });
    s = reduceBasicCalcState(s, { type: "digit", digit: "2" });
    s = reduceBasicCalcState(s, { type: "equals" });
    expect(s.currentEntry).toBe("16");

    // Error recovery via dot
    s = reduceBasicCalcState(s, { type: "operator", operator: "/" });
    s = reduceBasicCalcState(s, { type: "digit", digit: "0" });
    s = reduceBasicCalcState(s, { type: "equals" });
    expect(getBasicDisplayString(s)).toBe("Cannot divide by zero.");
    s = reduceBasicCalcState(s, { type: "dot" });
    expect(s.currentEntry).toBe("0.");
    s = reduceBasicCalcState(s, { type: "memoryClear" });
    s = reduceBasicCalcState(s, { type: "allClear" });
    expect(formatHandheldDisplay("1e25")).toContain("e");
    expect(formatHandheldDisplay("bad")).toBe("Error");
  });

  it("covers Scientific hyperbolic, arbitrary log, nthroot, mod, RAD/GRAD, and domain errors", () => {
    expect(evaluateScientific("acos(0.5)", "deg")).toMatchObject({ ok: true, value: 60 });
    expect(evaluateScientific("atan(1)", "deg")).toMatchObject({ ok: true, value: 45 });
    expect(evaluateScientific("atan(1)", "grad")).toMatchObject({ ok: true, value: 50 });
    expect(evaluateScientific("sinh(0)")).toMatchObject({ ok: true, value: 0 });
    expect(evaluateScientific("cosh(0)")).toMatchObject({ ok: true, value: 1 });
    expect(evaluateScientific("tanh(0)")).toMatchObject({ ok: true, value: 0 });
    expect(evaluateScientific("asinh(0)")).toMatchObject({ ok: true, value: 0 });
    expect(evaluateScientific("acosh(1)")).toMatchObject({ ok: true, value: 0 });
    expect(evaluateScientific("atanh(0)")).toMatchObject({ ok: true, value: 0 });
    expect(evaluateScientific("exp(0)")).toMatchObject({ ok: true, value: 1 });
    expect(evaluateScientific("pow10(2)")).toMatchObject({ ok: true, value: 100 });
    expect(evaluateScientific("abs(-7)")).toMatchObject({ ok: true, value: 7 });
    expect(evaluateScientific("log(8, 2)")).toMatchObject({ ok: true, value: 3 });
    expect(evaluateScientific("nthroot(16, 4)")).toMatchObject({ ok: true, value: 2 });
    expect(evaluateScientific("nthroot(-8, 3)")).toMatchObject({ ok: true, value: -2 });
    expect(evaluateScientific("17 mod 5")).toMatchObject({ ok: true, value: 2 });
    expect(evaluateScientific("25%")).toMatchObject({ ok: true, value: 0.25 });
    expect(evaluateScientific("fact(4)")).toMatchObject({ ok: true, value: 24 });
    expect(evaluateScientific("1e2 + 5")).toMatchObject({ ok: true, value: 105 });

    // Controlled errors
    expect(evaluateScientific("asin(2)").ok).toBe(false);
    expect(evaluateScientific("acos(-2)").ok).toBe(false);
    expect(evaluateScientific("acosh(0.5)").ok).toBe(false);
    expect(evaluateScientific("atanh(1)").ok).toBe(false);
    expect(evaluateScientific("log(-1, 2)").ok).toBe(false);
    expect(evaluateScientific("nthroot(-4, 2)").ok).toBe(false);
    expect(evaluateScientific("10 mod 0").ok).toBe(false);
    expect(evaluateScientific("unknownFn(2)").ok).toBe(false);
    expect(evaluateScientific("2^2000").ok).toBe(false);
    expect(evaluateScientific("(2 + 3").ok).toBe(false);
  });

  it("covers shared lib/calculation helpers", () => {
    expect(parseStrictIsoDate("2026-12-15")).not.toBeNull();
    expect(parseStrictIsoDate("bad")).toBeNull();
    expect(advanceByFrequency(new Date(2026, 0, 1), 1, "quarterly").getMonth()).toBe(3);
    expect(advanceByFrequency(new Date(2026, 0, 1), 1, "semiannual").getMonth()).toBe(6);
    expect(advanceByFrequency(new Date(2026, 0, 1), 1, "annual").getFullYear()).toBe(2027);
    expect(advanceByCompoundingSteps(new Date(2026, 0, 1), 1, 52).getDate()).toBe(8);
    expect(advanceByCompoundingSteps(new Date(2026, 0, 1), 1, 365).getDate()).toBe(2);

    expect(nominalToPeriodicRate(0, 12, 4).toNumber()).toBe(0);
    expect(earToPeriodicRate(0, 12).toNumber()).toBe(0);
    expect(continuousToPeriodicRate(0, 12).toNumber()).toBe(0);
    expect(roundDecimal(new FinDecimal(1.2345), 2).toNumber()).toBe(1.23);
    expect(currencyEpsilon("JPY").toNumber()).toBe(1);
    expect(formatPlainDecimal(new FinDecimal(0))).toBe("0");
    expect(formatCurrencyAmount(Number.NaN, "USD")).toBe("—");
    expect(formatCurrencyCompact(Number.NaN, "USD")).toBe("—");

    expect(parseStrictNumericInput("12.345", { label: "Rate", maxDecimalPlaces: 2 }).valid).toBe(
      false
    );
    expect(parseStrictNumericInput("0", { label: "Principal", allowZero: false }).valid).toBe(
      false
    );
    expect(parseStrictNumericInput("200", { label: "Rate", max: 100 }).valid).toBe(false);
  });
});
