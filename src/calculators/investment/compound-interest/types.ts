import type { CurrencyCode } from "@/lib/calculation/currency";

export type CompoundingFrequency =
  "daily" | "weekly" | "monthly" | "quarterly" | "semiannual" | "annual" | "continuous";

export type ContributionFrequency = "monthly" | "quarterly" | "semiannual" | "annual";
export type ContributionTiming = "end" | "beginning";
export type ContributionIncreaseType = "percent" | "fixed";

export interface CompoundInterestAdvancedInput {
  initialInvestment: number;
  annualRatePercent: number;
  durationYears: number;
  compoundingFrequency?: CompoundingFrequency;
  currency?: CurrencyCode;
  contributionAmount?: number;
  contributionFrequency?: ContributionFrequency;
  contributionTiming?: ContributionTiming;
  annualContributionIncreaseType?: ContributionIncreaseType;
  annualContributionIncreasePercent?: number;
  annualContributionIncreaseAmount?: number;
  oneTimeAdditionAmount?: number;
  oneTimeAdditionYear?: number;
  annualManagementFeePercent?: number;
  inflationRatePercent?: number;
  annualWithdrawalAmount?: number;
  targetAmount?: number;
}

export interface CompoundYearlyRow {
  year: number;
  startingBalance: number;
  contributions: number;
  withdrawals: number;
  grossInterest: number;
  fees: number;
  endingBalance: number;
  inflationAdjustedBalance: number;
  cumulativeContributions: number;
  cumulativeNetGrowth: number;
}

export interface CompoundMonthlyRow {
  month: number;
  startingBalance: number;
  contributions: number;
  withdrawals: number;
  grossInterest: number;
  fees: number;
  endingBalance: number;
  inflationAdjustedBalance: number;
}

export interface CompoundInterestAdvancedOutput {
  currency: CurrencyCode;
  compoundingFrequency: CompoundingFrequency;
  finalValue: number;
  initialInvestment: number;
  totalAdditionalContributions: number;
  totalContributions: number;
  totalWithdrawals: number;
  grossGrowth: number;
  totalFees: number;
  netGrowth: number;
  inflationAdjustedValue: number;
  effectiveAnnualReturnPercent: number;
  targetAchievementYears: number | null;
  withdrawalExceededBalance: boolean;
  yearlySchedule: CompoundYearlyRow[];
  monthlySchedule: CompoundMonthlyRow[];
}
