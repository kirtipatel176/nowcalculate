import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export interface CagrOutput {
  cagrPercent: number;
  totalReturnPercent: number;
  growthMultiple: number;
}

export function calculateCagr(input: {
  beginningValue: number;
  endingValue: number;
  durationYears: number;
}): CalcOutcome<CagrOutput> {
  if (!Number.isFinite(input.beginningValue) || input.beginningValue <= 0) {
    return { ok: false, error: "Beginning value must be positive (> 0)." };
  }
  if (!Number.isFinite(input.endingValue) || input.endingValue < 0) {
    return { ok: false, error: "Ending value cannot be negative." };
  }
  if (
    !Number.isFinite(input.durationYears) ||
    input.durationYears <= 0 ||
    input.durationYears > 200
  ) {
    return { ok: false, error: "Investment duration must be positive (0.01 to 200 years)." };
  }

  const multiple = input.endingValue / input.beginningValue;
  const cagr = input.endingValue === 0 ? -1 : Math.pow(multiple, 1 / input.durationYears) - 1;
  const totalReturn = (multiple - 1) * 100;

  return {
    ok: true,
    data: {
      cagrPercent: cagr * 100,
      totalReturnPercent: totalReturn,
      growthMultiple: multiple,
    },
  };
}
