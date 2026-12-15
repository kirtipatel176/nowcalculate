import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { FinDecimal } from "@/lib/calculation/decimal";

export interface RdInput {
  monthlyDeposit: number;
  annualRatePercent: number;
  tenureMonths: number;
  compoundingPerYear: 4 | 12 | 1;
  depositTiming: "beginning" | "end";
}

export interface RdScheduleRow {
  month: number;
  deposit: number;
  cumulativeDeposited: number;
  interestAccrued: number;
  balance: number;
}

export interface RdOutput {
  totalDeposited: number;
  totalInterest: number;
  maturityValue: number;
  schedule: readonly RdScheduleRow[];
}

/**
 * Computes Recurring Deposit maturity using exact installment compounding:
 * Each installment stays invested for (N - m + 1) months (beginning-of-month) or
 * (N - m) months (end-of-month) at compounding frequency m/year.
 */
export function calculateRd(input: RdInput): CalcOutcome<RdOutput> {
  if (!Number.isFinite(input.monthlyDeposit) || input.monthlyDeposit <= 0) {
    return { ok: false, error: "Monthly deposit must be greater than zero." };
  }
  if (
    !Number.isFinite(input.annualRatePercent) ||
    input.annualRatePercent < 0 ||
    input.annualRatePercent > 50
  ) {
    return { ok: false, error: "Annual interest rate must be between 0% and 50%." };
  }
  if (!Number.isInteger(input.tenureMonths) || input.tenureMonths < 1 || input.tenureMonths > 360) {
    return { ok: false, error: "Tenure must be between 1 and 360 months." };
  }

  const r = new FinDecimal(input.annualRatePercent).div(100).toNumber();
  const cpy = input.compoundingPerYear;
  const schedule: RdScheduleRow[] = [];

  // Track cumulative maturity value at end of each month k
  for (let k = 1; k <= input.tenureMonths; k++) {
    let balAtK = new FinDecimal(0);
    for (let i = 1; i <= k; i++) {
      const monthsHeld = input.depositTiming === "beginning" ? k - i + 1 : k - i;
      const yearsHeld = monthsHeld / 12;
      const growthFactor = r === 0 ? 1 : Math.pow(1 + r / cpy, cpy * yearsHeld);
      balAtK = balAtK.plus(new FinDecimal(input.monthlyDeposit).times(growthFactor));
    }
    const cumDep = new FinDecimal(input.monthlyDeposit).times(k);
    const interest = balAtK.minus(cumDep);
    schedule.push({
      month: k,
      deposit: input.monthlyDeposit,
      cumulativeDeposited: cumDep.toNumber(),
      interestAccrued: interest.toNumber(),
      balance: balAtK.toNumber(),
    });
  }

  const last = schedule[schedule.length - 1];
  return {
    ok: true,
    data: {
      totalDeposited: last.cumulativeDeposited,
      totalInterest: last.interestAccrued,
      maturityValue: last.balance,
      schedule,
    },
  };
}
