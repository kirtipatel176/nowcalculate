import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { calculateCompoundInterestAdvanced } from "@/calculators/investment/compound-interest/engine";
import type { CompoundingFrequency } from "@/calculators/investment/compound-interest/types";

export interface CompoundInterestInput {
  principal: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
  compoundingPerYear: 1 | 4 | 12;
}

export interface CompoundInterestOutput {
  futureValue: number;
  totalContributions: number;
  totalInterest: number;
}

const COMP_FREQ_MAP: Record<1 | 4 | 12, CompoundingFrequency> = {
  1: "annual",
  4: "quarterly",
  12: "monthly",
};

export function calculateCompoundInterest({
  principal,
  monthlyContribution,
  annualRatePercent,
  years,
  compoundingPerYear,
}: CompoundInterestInput): CalcOutcome<CompoundInterestOutput> {
  if (years <= 0) {
    return { ok: false, error: "Duration must be greater than zero years." };
  }

  const res = calculateCompoundInterestAdvanced({
    initialInvestment: principal,
    contributionAmount: monthlyContribution,
    contributionFrequency: "monthly",
    contributionTiming: "end",
    annualRatePercent,
    durationYears: years,
    compoundingFrequency: COMP_FREQ_MAP[compoundingPerYear],
  });

  if (!res.ok) {
    return { ok: false, error: res.error.message };
  }

  return {
    ok: true,
    data: {
      futureValue: res.data.finalValue,
      totalContributions: res.data.totalContributions,
      totalInterest: res.data.netGrowth,
    },
  };
}
