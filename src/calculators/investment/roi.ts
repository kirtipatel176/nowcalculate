import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { FinDecimal } from "@/lib/calculation/decimal";

export interface RoiInput {
  initialInvestment: number;
  finalProceeds: number;
  additionalIncome: number;
  additionalExpenses: number;
  durationYears?: number;
}

export interface RoiOutput {
  totalInvestmentCost: number;
  totalGrossReturn: number;
  netProfit: number;
  roiPercent: number;
  simpleAnnualizedRoiPercent?: number;
}

export function calculateRoi(input: RoiInput): CalcOutcome<RoiOutput> {
  if (!Number.isFinite(input.initialInvestment) || input.initialInvestment <= 0) {
    return { ok: false, error: "Initial investment must be greater than zero." };
  }
  if (
    !Number.isFinite(input.finalProceeds) ||
    input.finalProceeds < 0 ||
    input.additionalIncome < 0 ||
    input.additionalExpenses < 0
  ) {
    return { ok: false, error: "Proceeds, additional income, and expenses cannot be negative." };
  }

  const totalCost = new FinDecimal(input.initialInvestment).plus(input.additionalExpenses);
  const totalGrossReturn = new FinDecimal(input.finalProceeds).plus(input.additionalIncome);
  const netProfit = totalGrossReturn.minus(totalCost);
  const roiPercent = netProfit.div(totalCost).times(100).toNumber();

  let simpleAnnualizedRoiPercent: number | undefined;
  if (input.durationYears !== undefined && input.durationYears > 0) {
    simpleAnnualizedRoiPercent = roiPercent / input.durationYears;
  }

  return {
    ok: true,
    data: {
      totalInvestmentCost: totalCost.toNumber(),
      totalGrossReturn: totalGrossReturn.toNumber(),
      netProfit: netProfit.toNumber(),
      roiPercent,
      simpleAnnualizedRoiPercent,
    },
  };
}
