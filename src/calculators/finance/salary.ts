import { calculateIndiaIncomeTax } from "@/calculators/tax/india-income-tax";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { FinDecimal, type DecimalValue } from "@/lib/calculation/decimal";

export type PayFrequency = "annual" | "monthly" | "weekly" | "hourly";

export interface SalaryInput {
  amount: number;
  payFrequency: PayFrequency;
  hoursPerWeek: number;
  weeksPerYear: number;
  annualBonus: number;
  annualPreTaxDeductions: number;
  jurisdiction: "none" | "india";
  indiaRegime?: "new" | "old";
}

export interface SalaryOutput {
  annualGrossBase: number;
  annualGrossTotal: number;
  monthlyGross: number;
  weeklyGross: number;
  hourlyGross: number;
  estimatedTax: number;
  annualNetTakeHome: number;
  monthlyNetTakeHome: number;
}

export function calculateSalary(input: SalaryInput): CalcOutcome<SalaryOutput> {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return { ok: false, error: "Gross salary amount must be greater than zero." };
  }
  if (!Number.isFinite(input.hoursPerWeek) || input.hoursPerWeek <= 0 || input.hoursPerWeek > 168) {
    return { ok: false, error: "Working hours per week must be between 1 and 168." };
  }
  if (
    !Number.isFinite(input.weeksPerYear) ||
    input.weeksPerYear <= 0 ||
    input.weeksPerYear > 52.18
  ) {
    return { ok: false, error: "Working weeks per year must be between 1 and 52." };
  }
  if (input.annualBonus < 0 || input.annualPreTaxDeductions < 0) {
    return { ok: false, error: "Bonuses and deductions cannot be negative." };
  }

  let annualBase: DecimalValue;
  const amt = new FinDecimal(input.amount);
  if (input.payFrequency === "annual") annualBase = amt;
  else if (input.payFrequency === "monthly") annualBase = amt.times(12);
  else if (input.payFrequency === "weekly") annualBase = amt.times(input.weeksPerYear);
  else annualBase = amt.times(input.hoursPerWeek).times(input.weeksPerYear);

  const annualTotal = annualBase.plus(input.annualBonus);
  const totalHoursYear = input.hoursPerWeek * input.weeksPerYear;

  let estimatedTax = 0;
  if (input.jurisdiction === "india") {
    const taxRes = calculateIndiaIncomeTax({
      financialYear: "2025-26",
      regime: input.indiaRegime ?? "new",
      ageCategory: "below-60",
      isSalaried: true,
      grossSalaryAndIncome: annualTotal.toNumber(),
      eligibleDeductions: input.annualPreTaxDeductions,
      taxAlreadyPaid: 0,
    });
    if (taxRes.ok) {
      estimatedTax = taxRes.data.totalEstimatedTax;
    }
  }

  const annualNet = Math.max(
    0,
    annualTotal.minus(estimatedTax).minus(input.annualPreTaxDeductions).toNumber()
  );

  return {
    ok: true,
    data: {
      annualGrossBase: annualBase.toNumber(),
      annualGrossTotal: annualTotal.toNumber(),
      monthlyGross: annualTotal.div(12).toNumber(),
      weeklyGross: annualTotal.div(input.weeksPerYear).toNumber(),
      hourlyGross: annualTotal.div(totalHoursYear).toNumber(),
      estimatedTax,
      annualNetTakeHome: annualNet,
      monthlyNetTakeHome: new FinDecimal(annualNet).div(12).toNumber(),
    },
  };
}
