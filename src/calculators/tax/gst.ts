import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { FinDecimal, type DecimalValue } from "@/lib/calculation/decimal";

export type GstMode = "add" | "remove" | "find-tax";
export type GstSupplyType = "intra-state" | "inter-state";

export interface GstInput {
  mode: GstMode;
  amount: number;
  ratePercent: number;
  supplyType: GstSupplyType;
}

export interface GstOutput {
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
}

export function calculateGst(input: GstInput): CalcOutcome<GstOutput> {
  if (!Number.isFinite(input.amount) || input.amount < 0) {
    return { ok: false, error: "Enter an amount of zero or more." };
  }
  if (!Number.isFinite(input.ratePercent) || input.ratePercent < 0 || input.ratePercent > 100) {
    return { ok: false, error: "GST rate must be between 0% and 100%." };
  }

  const amt = new FinDecimal(input.amount);
  const rate = new FinDecimal(input.ratePercent).div(100);

  let base: DecimalValue;
  let gst: DecimalValue;
  let total: DecimalValue;

  if (input.mode === "remove") {
    total = amt;
    base = amt.div(new FinDecimal(1).plus(rate));
    gst = total.minus(base);
  } else {
    base = amt;
    gst = amt.times(rate);
    total = base.plus(gst);
  }

  const cgst = input.supplyType === "intra-state" ? gst.div(2) : new FinDecimal(0);
  const sgst = input.supplyType === "intra-state" ? gst.div(2) : new FinDecimal(0);
  const igst = input.supplyType === "inter-state" ? gst : new FinDecimal(0);

  return {
    ok: true,
    data: {
      baseAmount: base.toNumber(),
      gstAmount: gst.toNumber(),
      totalAmount: total.toNumber(),
      cgstAmount: cgst.toNumber(),
      sgstAmount: sgst.toNumber(),
      igstAmount: igst.toNumber(),
    },
  };
}
