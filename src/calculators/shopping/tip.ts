import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { FinDecimal } from "@/lib/calculation/decimal";

export interface TipInput {
  billAmount: number;
  tipMode: "percent" | "fixed";
  tipValue: number;
  taxPercent: number;
  tipOnAfterTax: boolean;
  peopleCount: number;
}

export interface TipOutput {
  billSubtotal: number;
  taxAmount: number;
  tipAmount: number;
  totalBill: number;
  tipPerPerson: number;
  totalPerPerson: number;
  effectiveTipPercentOfSubtotal: number;
}

export function calculateTip(input: TipInput): CalcOutcome<TipOutput> {
  if (!Number.isFinite(input.billAmount) || input.billAmount < 0) {
    return { ok: false, error: "Bill amount cannot be negative." };
  }
  if (!Number.isFinite(input.tipValue) || input.tipValue < 0) {
    return { ok: false, error: "Tip cannot be negative." };
  }
  if (!Number.isFinite(input.taxPercent) || input.taxPercent < 0 || input.taxPercent > 100) {
    return { ok: false, error: "Sales tax must be between 0% and 100%." };
  }
  if (!Number.isInteger(input.peopleCount) || input.peopleCount < 1 || input.peopleCount > 500) {
    return { ok: false, error: "Number of people must be between 1 and 500." };
  }

  const bill = new FinDecimal(input.billAmount);
  const tax = bill.times(input.taxPercent).div(100);
  const tipBase = input.tipOnAfterTax ? bill.plus(tax) : bill;

  const tip =
    input.tipMode === "percent"
      ? tipBase.times(input.tipValue).div(100)
      : new FinDecimal(input.tipValue);

  const total = bill.plus(tax).plus(tip);
  const ppl = new FinDecimal(input.peopleCount);

  return {
    ok: true,
    data: {
      billSubtotal: bill.toNumber(),
      taxAmount: tax.toNumber(),
      tipAmount: tip.toNumber(),
      totalBill: total.toNumber(),
      tipPerPerson: tip.div(ppl).toNumber(),
      totalPerPerson: total.div(ppl).toNumber(),
      effectiveTipPercentOfSubtotal: bill.gt(0) ? tip.div(bill).times(100).toNumber() : 0,
    },
  };
}
