import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { FinDecimal } from "@/lib/calculation/decimal";

export type SimpleInterestSolveFor = "interest" | "principal" | "rate" | "time";
export type SimpleInterestTimeUnit = "years" | "months" | "days";

export interface SimpleInterestInput {
  solveFor: SimpleInterestSolveFor;
  principal: number;
  annualRatePercent: number;
  durationValue: number;
  durationUnit: SimpleInterestTimeUnit;
  interestAmount: number;
}

export interface SimpleInterestOutput {
  principal: number;
  annualRatePercent: number;
  timeYears: number;
  interest: number;
  finalAmount: number;
}

function toYears(value: number, unit: SimpleInterestTimeUnit): number {
  if (unit === "years") return value;
  if (unit === "months") return value / 12;
  return value / 365;
}

export function calculateSimpleInterest(
  input: SimpleInterestInput
): CalcOutcome<SimpleInterestOutput> {
  if (
    !Number.isFinite(input.principal) ||
    !Number.isFinite(input.annualRatePercent) ||
    !Number.isFinite(input.durationValue) ||
    !Number.isFinite(input.interestAmount)
  ) {
    return { ok: false, error: "Enter valid finite numbers for all fields." };
  }

  if (input.solveFor === "interest") {
    if (input.principal < 0 || input.annualRatePercent < 0 || input.durationValue < 0) {
      return { ok: false, error: "Principal, rate, and duration cannot be negative." };
    }
    const t = toYears(input.durationValue, input.durationUnit);
    const interest = new FinDecimal(input.principal)
      .times(input.annualRatePercent)
      .div(100)
      .times(t)
      .toNumber();
    return {
      ok: true,
      data: {
        principal: input.principal,
        annualRatePercent: input.annualRatePercent,
        timeYears: t,
        interest,
        finalAmount: new FinDecimal(input.principal).plus(interest).toNumber(),
      },
    };
  }

  if (input.solveFor === "principal") {
    const t = toYears(input.durationValue, input.durationUnit);
    const r = input.annualRatePercent / 100;
    if (r <= 0 || t <= 0) {
      return {
        ok: false,
        error: "Interest rate and duration must be positive to solve for principal.",
      };
    }
    if (input.interestAmount < 0) return { ok: false, error: "Interest cannot be negative." };
    const principal = new FinDecimal(input.interestAmount).div(r * t).toNumber();
    return {
      ok: true,
      data: {
        principal,
        annualRatePercent: input.annualRatePercent,
        timeYears: t,
        interest: input.interestAmount,
        finalAmount: principal + input.interestAmount,
      },
    };
  }

  if (input.solveFor === "rate") {
    const t = toYears(input.durationValue, input.durationUnit);
    if (input.principal <= 0 || t <= 0) {
      return { ok: false, error: "Principal and duration must be positive to solve for rate." };
    }
    if (input.interestAmount < 0) return { ok: false, error: "Interest cannot be negative." };
    const rPercent = new FinDecimal(input.interestAmount)
      .div(input.principal * t)
      .times(100)
      .toNumber();
    return {
      ok: true,
      data: {
        principal: input.principal,
        annualRatePercent: rPercent,
        timeYears: t,
        interest: input.interestAmount,
        finalAmount: input.principal + input.interestAmount,
      },
    };
  }

  // solveFor === "time"
  const r = input.annualRatePercent / 100;
  if (input.principal <= 0 || r <= 0) {
    return {
      ok: false,
      error: "Principal and interest rate must be positive to solve for duration.",
    };
  }
  if (input.interestAmount < 0) return { ok: false, error: "Interest cannot be negative." };
  const t = new FinDecimal(input.interestAmount).div(input.principal * r).toNumber();
  return {
    ok: true,
    data: {
      principal: input.principal,
      annualRatePercent: input.annualRatePercent,
      timeYears: t,
      interest: input.interestAmount,
      finalAmount: input.principal + input.interestAmount,
    },
  };
}
