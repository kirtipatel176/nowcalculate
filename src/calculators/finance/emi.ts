import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { calculateEmiAdvanced } from "./emi/engine";

export interface EmiInput {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
}

export interface EmiOutput {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
}

export function calculateEmi({
  principal,
  annualRatePercent,
  tenureMonths,
}: EmiInput): CalcOutcome<EmiOutput> {
  const result = calculateEmiAdvanced({
    loanAmount: principal,
    annualRatePercent,
    tenureValue: tenureMonths,
    tenureUnit: "months",
  });

  if (!result.ok) {
    return { ok: false, error: result.error.message };
  }

  return {
    ok: true,
    data: {
      monthlyPayment: result.data.monthlyEmi,
      totalPayment: result.data.totalScheduledRepayment,
      totalInterest: result.data.totalInterest,
    },
  };
}
