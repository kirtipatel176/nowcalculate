import { calculateCompoundInterestAdvanced } from "@/calculators/investment/compound-interest/engine";
import type {
  CompoundYearlyRow,
  ContributionFrequency,
} from "@/calculators/investment/compound-interest/types";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import type { CurrencyCode } from "@/lib/calculation/currency";

export interface SipInput {
  regularInvestment: number;
  frequency: ContributionFrequency;
  expectedAnnualReturnPercent: number;
  returnConvention: "nominal" | "effective";
  durationYears: number;
  contributionTiming: "end" | "beginning";
  annualStepUpPercent: number;
  inflationRatePercent: number;
  currency: CurrencyCode;
}

export interface SipOutput {
  totalInvested: number;
  estimatedGrowth: number;
  finalValue: number;
  inflationAdjustedValue: number;
  effectiveAnnualReturnPercent: number;
  annualSchedule: readonly CompoundYearlyRow[];
}

function effectiveToNominalPercent(earPercent: number, periodsPerYear: number): number {
  const ear = earPercent / 100;
  if (ear <= -1) return earPercent;
  return (Math.pow(1 + ear, 1 / periodsPerYear) - 1) * periodsPerYear * 100;
}

function freqCount(freq: ContributionFrequency): number {
  if (freq === "monthly") return 12;
  if (freq === "quarterly") return 4;
  if (freq === "semiannual") return 2;
  return 1;
}

export function calculateSip(input: SipInput): CalcOutcome<SipOutput> {
  if (!Number.isFinite(input.regularInvestment) || input.regularInvestment <= 0) {
    return { ok: false, error: "Regular investment amount must be greater than zero." };
  }
  if (
    !Number.isFinite(input.durationYears) ||
    input.durationYears < 1 ||
    input.durationYears > 80
  ) {
    return { ok: false, error: "Investment duration must be between 1 and 80 years." };
  }
  if (
    !Number.isFinite(input.annualStepUpPercent) ||
    input.annualStepUpPercent < 0 ||
    input.annualStepUpPercent > 100
  ) {
    return { ok: false, error: "Annual step-up must be between 0% and 100%." };
  }

  const m = freqCount(input.frequency);
  const nominalRatePercent =
    input.returnConvention === "effective"
      ? effectiveToNominalPercent(input.expectedAnnualReturnPercent, m)
      : input.expectedAnnualReturnPercent;

  const ciRes = calculateCompoundInterestAdvanced({
    initialInvestment: 0,
    annualRatePercent: nominalRatePercent,
    durationYears: input.durationYears,
    compoundingFrequency: input.frequency,
    contributionAmount: input.regularInvestment,
    contributionFrequency: input.frequency,
    contributionTiming: input.contributionTiming,
    annualContributionIncreaseType: "percent",
    annualContributionIncreasePercent: input.annualStepUpPercent,
    oneTimeAdditionAmount: 0,
    oneTimeAdditionYear: 1,
    annualManagementFeePercent: 0,
    inflationRatePercent: Math.max(0, input.inflationRatePercent),
    annualWithdrawalAmount: 0,
    currency: input.currency,
  });

  if (!ciRes.ok) {
    return { ok: false, error: ciRes.error.message };
  }

  return {
    ok: true,
    data: {
      totalInvested: ciRes.data.totalContributions,
      estimatedGrowth: ciRes.data.netGrowth,
      finalValue: ciRes.data.finalValue,
      inflationAdjustedValue: ciRes.data.inflationAdjustedValue,
      effectiveAnnualReturnPercent: ciRes.data.effectiveAnnualReturnPercent,
      annualSchedule: ciRes.data.yearlySchedule,
    },
  };
}
