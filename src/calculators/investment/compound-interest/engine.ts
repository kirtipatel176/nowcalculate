import { FinDecimal } from "@/lib/calculation/decimal";
import { errResult, okResult, type EngineResult } from "@/lib/calculation/error-types";
import { roundToCurrency } from "@/lib/calculation/rounding";
import { simulateCompoundCashFlow } from "./cash-flow";
import { compoundInterestInputSchema } from "./schema";
import type { CompoundInterestAdvancedInput, CompoundInterestAdvancedOutput } from "./types";

export function calculateCompoundInterestAdvanced(
  rawInput: CompoundInterestAdvancedInput
): EngineResult<CompoundInterestAdvancedOutput> {
  const parsed = compoundInterestInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return errResult("VALIDATION_ERROR", issue.message, issue.path[0]?.toString());
  }

  const input = parsed.data;
  const initialDec = roundToCurrency(new FinDecimal(input.initialInvestment), input.currency);

  const sim = simulateCompoundCashFlow({
    initialInvestment: initialDec,
    annualRatePercent: new FinDecimal(input.annualRatePercent),
    durationYears: input.durationYears,
    compoundingFrequency: input.compoundingFrequency,
    contributionAmount: new FinDecimal(input.contributionAmount),
    contributionFrequency: input.contributionFrequency,
    contributionTiming: input.contributionTiming,
    annualContributionIncreaseType: input.annualContributionIncreaseType,
    annualContributionIncreasePercent: new FinDecimal(input.annualContributionIncreasePercent),
    annualContributionIncreaseAmount: new FinDecimal(input.annualContributionIncreaseAmount),
    oneTimeAdditionAmount: new FinDecimal(input.oneTimeAdditionAmount),
    oneTimeAdditionYear: input.oneTimeAdditionYear,
    annualManagementFeePercent: new FinDecimal(input.annualManagementFeePercent),
    inflationRatePercent: new FinDecimal(input.inflationRatePercent),
    annualWithdrawalAmount: new FinDecimal(input.annualWithdrawalAmount),
    targetAmount: input.targetAmount !== undefined ? new FinDecimal(input.targetAmount) : undefined,
    currency: input.currency,
  });

  const totalContributions = roundToCurrency(
    initialDec.plus(sim.totalAdditionalContributions),
    input.currency
  );

  return okResult({
    currency: input.currency,
    compoundingFrequency: input.compoundingFrequency,
    finalValue: sim.finalValue.toNumber(),
    initialInvestment: initialDec.toNumber(),
    totalAdditionalContributions: sim.totalAdditionalContributions.toNumber(),
    totalContributions: totalContributions.toNumber(),
    totalWithdrawals: sim.totalWithdrawals.toNumber(),
    grossGrowth: sim.grossGrowth.toNumber(),
    totalFees: sim.totalFees.toNumber(),
    netGrowth: sim.netGrowth.toNumber(),
    inflationAdjustedValue: sim.inflationAdjustedValue.toNumber(),
    effectiveAnnualReturnPercent: sim.effectiveAnnualReturnPercent.toNumber(),
    targetAchievementYears: sim.targetAchievementYears,
    withdrawalExceededBalance: sim.withdrawalExceededBalance,
    yearlySchedule: sim.yearlySchedule,
    monthlySchedule: sim.monthlySchedule,
  });
}
