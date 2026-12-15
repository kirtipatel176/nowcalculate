import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { FinDecimal } from "@/lib/calculation/decimal";

export interface FdInput {
  principal: number;
  annualRatePercent: number;
  tenureYears: number;
  compoundingPerYear: 1 | 2 | 4 | 12;
  payoutMode: "cumulative" | "monthly" | "quarterly";
}

export interface FdYearRow {
  year: number;
  openingBalance: number;
  interestEarned: number;
  closingBalance: number;
}

export interface FdOutput {
  principal: number;
  maturityValue: number;
  totalInterest: number;
  periodicPayout: number;
  effectiveAnnualYieldPercent: number;
  schedule: readonly FdYearRow[];
}

export function calculateFd(input: FdInput): CalcOutcome<FdOutput> {
  if (!Number.isFinite(input.principal) || input.principal <= 0) {
    return { ok: false, error: "Deposit principal must be greater than zero." };
  }
  if (
    !Number.isFinite(input.annualRatePercent) ||
    input.annualRatePercent < 0 ||
    input.annualRatePercent > 50
  ) {
    return { ok: false, error: "Interest rate must be between 0% and 50%." };
  }
  if (!Number.isFinite(input.tenureYears) || input.tenureYears <= 0 || input.tenureYears > 50) {
    return { ok: false, error: "Tenure must be between 0.01 and 50 years." };
  }

  const p = new FinDecimal(input.principal);
  const r = input.annualRatePercent / 100;
  const m = input.compoundingPerYear;
  const schedule: FdYearRow[] = [];

  if (input.payoutMode === "cumulative") {
    const maturityValue =
      r === 0 ? p.toNumber() : p.times(Math.pow(1 + r / m, m * input.tenureYears)).toNumber();
    const totalInterest = new FinDecimal(maturityValue).minus(p).toNumber();
    const earPercent = r === 0 ? 0 : (Math.pow(1 + r / m, m) - 1) * 100;

    const fullYears = Math.ceil(input.tenureYears);
    let prevBal = input.principal;
    for (let yr = 1; yr <= fullYears; yr++) {
      const tEnd = Math.min(yr, input.tenureYears);
      const nextBal = r === 0 ? input.principal : p.times(Math.pow(1 + r / m, m * tEnd)).toNumber();
      schedule.push({
        year: yr,
        openingBalance: prevBal,
        interestEarned: nextBal - prevBal,
        closingBalance: nextBal,
      });
      prevBal = nextBal;
    }

    return {
      ok: true,
      data: {
        principal: input.principal,
        maturityValue,
        totalInterest,
        periodicPayout: 0,
        effectiveAnnualYieldPercent: earPercent,
        schedule,
      },
    };
  }

  // Non-cumulative periodic interest payout (simple periodic payout on principal)
  const payoutsPerYear = input.payoutMode === "monthly" ? 12 : 4;
  const periodicPayout = p.times(r).div(payoutsPerYear).toNumber();
  const totalInterest = p.times(r).times(input.tenureYears).toNumber();

  return {
    ok: true,
    data: {
      principal: input.principal,
      maturityValue: input.principal,
      totalInterest,
      periodicPayout,
      effectiveAnnualYieldPercent: input.annualRatePercent,
      schedule: [],
    },
  };
}
