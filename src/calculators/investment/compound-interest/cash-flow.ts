import type { CurrencyCode } from "@/lib/calculation/currency";
import { FinDecimal, type DecimalValue } from "@/lib/calculation/decimal";
import {
  continuousToPeriodicRate,
  nominalToPeriodicRate,
  periodicRateToEarPercent,
} from "@/lib/calculation/interest-rate";
import { roundDecimal, roundToCurrency } from "@/lib/calculation/rounding";
import type {
  CompoundingFrequency,
  CompoundMonthlyRow,
  CompoundYearlyRow,
  ContributionFrequency,
  ContributionIncreaseType,
  ContributionTiming,
} from "./types";

export function compoundingPeriodsPerYear(freq: CompoundingFrequency): number | "continuous" {
  switch (freq) {
    case "daily":
      return 365;
    case "weekly":
      return 52;
    case "monthly":
      return 12;
    case "quarterly":
      return 4;
    case "semiannual":
      return 2;
    case "annual":
      return 1;
    case "continuous":
      return "continuous";
  }
}

export function contributionPeriodsPerYear(freq: ContributionFrequency): number {
  switch (freq) {
    case "monthly":
      return 12;
    case "quarterly":
      return 4;
    case "semiannual":
      return 2;
    case "annual":
      return 1;
  }
}

function contributionIntervalMonths(freq: ContributionFrequency): number {
  switch (freq) {
    case "monthly":
      return 1;
    case "quarterly":
      return 3;
    case "semiannual":
      return 6;
    case "annual":
      return 12;
  }
}

export function simulateCompoundCashFlow(params: {
  initialInvestment: DecimalValue;
  annualRatePercent: DecimalValue;
  durationYears: number;
  compoundingFrequency: CompoundingFrequency;
  contributionAmount: DecimalValue;
  contributionFrequency: ContributionFrequency;
  contributionTiming: ContributionTiming;
  annualContributionIncreaseType: ContributionIncreaseType;
  annualContributionIncreasePercent: DecimalValue;
  annualContributionIncreaseAmount: DecimalValue;
  oneTimeAdditionAmount: DecimalValue;
  oneTimeAdditionYear: number;
  annualManagementFeePercent: DecimalValue;
  inflationRatePercent: DecimalValue;
  annualWithdrawalAmount: DecimalValue;
  targetAmount?: DecimalValue;
  currency: CurrencyCode;
}): {
  finalValue: DecimalValue;
  totalAdditionalContributions: DecimalValue;
  totalWithdrawals: DecimalValue;
  grossGrowth: DecimalValue;
  totalFees: DecimalValue;
  netGrowth: DecimalValue;
  inflationAdjustedValue: DecimalValue;
  effectiveAnnualReturnPercent: DecimalValue;
  targetAchievementYears: number | null;
  withdrawalExceededBalance: boolean;
  yearlySchedule: CompoundYearlyRow[];
  monthlySchedule: CompoundMonthlyRow[];
} {
  const {
    initialInvestment,
    annualRatePercent,
    durationYears,
    compoundingFrequency,
    contributionAmount,
    contributionFrequency,
    contributionTiming,
    annualContributionIncreaseType,
    annualContributionIncreasePercent,
    annualContributionIncreaseAmount,
    oneTimeAdditionAmount,
    oneTimeAdditionYear,
    annualManagementFeePercent,
    inflationRatePercent,
    annualWithdrawalAmount,
    targetAmount,
    currency,
  } = params;

  const compFreq = compoundingPeriodsPerYear(compoundingFrequency);
  const monthlyRate =
    compFreq === "continuous"
      ? continuousToPeriodicRate(annualRatePercent, 12)
      : nominalToPeriodicRate(annualRatePercent, compFreq, 12);

  const effectiveAnnualReturnPercent = roundDecimal(periodicRateToEarPercent(monthlyRate, 12), 4);

  if (durationYears === 0) {
    const initialRounded = roundToCurrency(initialInvestment, currency);
    return {
      finalValue: initialRounded,
      totalAdditionalContributions: new FinDecimal(0),
      totalWithdrawals: new FinDecimal(0),
      grossGrowth: new FinDecimal(0),
      totalFees: new FinDecimal(0),
      netGrowth: new FinDecimal(0),
      inflationAdjustedValue: initialRounded,
      effectiveAnnualReturnPercent,
      targetAchievementYears: targetAmount && initialRounded.gte(targetAmount) ? 0 : null,
      withdrawalExceededBalance: false,
      yearlySchedule: [],
      monthlySchedule: [],
    };
  }

  const totalMonths = Math.max(1, Math.round(durationYears * 12));
  const intervalMonths = contributionIntervalMonths(contributionFrequency);

  let balance = initialInvestment;
  let currentContribution = contributionAmount;
  let totalAdditionalContributions = new FinDecimal(0);
  let totalWithdrawals = new FinDecimal(0);
  let totalGrossInterest = new FinDecimal(0);
  let totalFees = new FinDecimal(0);
  let targetAchievementYears: number | null = targetAmount && balance.gte(targetAmount) ? 0 : null;
  let withdrawalExceededBalance = false;

  const yearlySchedule: CompoundYearlyRow[] = [];
  const monthlySchedule: CompoundMonthlyRow[] = [];
  const inflationFactorBase = new FinDecimal(1).plus(inflationRatePercent.div(100));
  const feeRate = annualManagementFeePercent.div(100);
  const contribStepGrowth = new FinDecimal(1).plus(annualContributionIncreasePercent.div(100));

  let yrStartingBalance = balance;
  let yrContrib = new FinDecimal(0);
  let yrInterest = new FinDecimal(0);
  let yrWithdrawal = new FinDecimal(0);
  let yrFee = new FinDecimal(0);
  let monthsInCurrentYear = 0;

  for (let m = 1; m <= totalMonths; m += 1) {
    const yr = Math.ceil(m / 12);
    const monthInYear = ((m - 1) % 12) + 1;
    if (monthInYear === 1) {
      yrStartingBalance = balance;
      yrContrib = new FinDecimal(0);
      yrInterest = new FinDecimal(0);
      yrWithdrawal = new FinDecimal(0);
      yrFee = new FinDecimal(0);
      monthsInCurrentYear = 0;
    }
    monthsInCurrentYear += 1;

    const monthStart = balance;
    let monthContrib = new FinDecimal(0);

    // One-time addition applied at start of the selected year
    if (oneTimeAdditionAmount.gt(0) && monthInYear === 1 && yr === oneTimeAdditionYear) {
      balance = balance.plus(oneTimeAdditionAmount);
      monthContrib = monthContrib.plus(oneTimeAdditionAmount);
      yrContrib = yrContrib.plus(oneTimeAdditionAmount);
      totalAdditionalContributions = totalAdditionalContributions.plus(oneTimeAdditionAmount);
    }

    const isContributionMonth =
      currentContribution.gt(0) &&
      (contributionTiming === "beginning"
        ? (m - 1) % intervalMonths === 0
        : m % intervalMonths === 0);

    if (contributionTiming === "beginning" && isContributionMonth) {
      balance = balance.plus(currentContribution);
      monthContrib = monthContrib.plus(currentContribution);
      yrContrib = yrContrib.plus(currentContribution);
      totalAdditionalContributions = totalAdditionalContributions.plus(currentContribution);
    }

    const monthInterest = balance.times(monthlyRate);
    balance = balance.plus(monthInterest);
    yrInterest = yrInterest.plus(monthInterest);
    totalGrossInterest = totalGrossInterest.plus(monthInterest);

    if (contributionTiming === "end" && isContributionMonth) {
      balance = balance.plus(currentContribution);
      monthContrib = monthContrib.plus(currentContribution);
      yrContrib = yrContrib.plus(currentContribution);
      totalAdditionalContributions = totalAdditionalContributions.plus(currentContribution);
    }

    let monthWithdrawal = new FinDecimal(0);
    let monthFee = new FinDecimal(0);

    const isEndOfYearOrFinal = monthInYear === 12 || m === totalMonths;
    if (isEndOfYearOrFinal) {
      const yearFraction = new FinDecimal(monthsInCurrentYear).div(12);
      if (annualWithdrawalAmount.gt(0)) {
        const scaledWithdrawal = annualWithdrawalAmount.times(yearFraction);
        if (scaledWithdrawal.gt(balance)) {
          withdrawalExceededBalance = true;
        }
        monthWithdrawal = FinDecimal.min(FinDecimal.max(0, balance), scaledWithdrawal);
        balance = balance.minus(monthWithdrawal);
        yrWithdrawal = yrWithdrawal.plus(monthWithdrawal);
        totalWithdrawals = totalWithdrawals.plus(monthWithdrawal);
      }

      if (feeRate.gt(0) && balance.gt(0)) {
        monthFee = balance.times(feeRate).times(yearFraction);
        balance = FinDecimal.max(0, balance.minus(monthFee));
        yrFee = yrFee.plus(monthFee);
        totalFees = totalFees.plus(monthFee);
      }
    }

    const elapsedYears = new FinDecimal(m).div(12);
    const monthInflationAdjusted = inflationFactorBase.gt(0)
      ? balance.div(inflationFactorBase.pow(elapsedYears))
      : balance;

    if (targetAmount && targetAchievementYears === null && balance.gte(targetAmount)) {
      targetAchievementYears = roundDecimal(elapsedYears, 2).toNumber();
    }

    monthlySchedule.push({
      month: m,
      startingBalance: roundToCurrency(monthStart, currency).toNumber(),
      contributions: roundToCurrency(monthContrib, currency).toNumber(),
      withdrawals: roundToCurrency(monthWithdrawal, currency).toNumber(),
      grossInterest: roundToCurrency(monthInterest, currency).toNumber(),
      fees: roundToCurrency(monthFee, currency).toNumber(),
      endingBalance: roundToCurrency(balance, currency).toNumber(),
      inflationAdjustedBalance: roundToCurrency(monthInflationAdjusted, currency).toNumber(),
    });

    if (isEndOfYearOrFinal) {
      const cumulativeContrib = initialInvestment.plus(totalAdditionalContributions);
      const cumulativeNet = totalGrossInterest.minus(totalFees);

      yearlySchedule.push({
        year: yr,
        startingBalance: roundToCurrency(yrStartingBalance, currency).toNumber(),
        contributions: roundToCurrency(yrContrib, currency).toNumber(),
        withdrawals: roundToCurrency(yrWithdrawal, currency).toNumber(),
        grossInterest: roundToCurrency(yrInterest, currency).toNumber(),
        fees: roundToCurrency(yrFee, currency).toNumber(),
        endingBalance: roundToCurrency(balance, currency).toNumber(),
        inflationAdjustedBalance: roundToCurrency(monthInflationAdjusted, currency).toNumber(),
        cumulativeContributions: roundToCurrency(cumulativeContrib, currency).toNumber(),
        cumulativeNetGrowth: roundToCurrency(cumulativeNet, currency).toNumber(),
      });

      if (annualContributionIncreaseType === "fixed" && annualContributionIncreaseAmount.gt(0)) {
        currentContribution = currentContribution.plus(annualContributionIncreaseAmount);
      } else if (
        annualContributionIncreaseType === "percent" &&
        annualContributionIncreasePercent.gt(0)
      ) {
        currentContribution = currentContribution.times(contribStepGrowth);
      }
    }
  }

  const finalRounded = roundToCurrency(balance, currency);
  const inflationAdjustedFinal = inflationFactorBase.gt(0)
    ? roundToCurrency(balance.div(inflationFactorBase.pow(totalMonths / 12)), currency)
    : finalRounded;
  const grossRounded = roundToCurrency(totalGrossInterest, currency);
  const feesRounded = roundToCurrency(totalFees, currency);
  const netRounded = roundToCurrency(totalGrossInterest.minus(totalFees), currency);

  return {
    finalValue: finalRounded,
    totalAdditionalContributions: roundToCurrency(totalAdditionalContributions, currency),
    totalWithdrawals: roundToCurrency(totalWithdrawals, currency),
    grossGrowth: grossRounded,
    totalFees: feesRounded,
    netGrowth: netRounded,
    inflationAdjustedValue: inflationAdjustedFinal,
    effectiveAnnualReturnPercent,
    targetAchievementYears,
    withdrawalExceededBalance,
    yearlySchedule,
    monthlySchedule,
  };
}
