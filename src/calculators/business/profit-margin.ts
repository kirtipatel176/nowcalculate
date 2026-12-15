import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { FinDecimal } from "@/lib/calculation/decimal";

export type ProfitMarginMode = "from-cost-revenue" | "from-cost-margin" | "from-cost-markup";

export interface ProfitMarginOutput {
  cost: number;
  revenue: number;
  grossProfit: number;
  grossMarginPercent: number;
  markupPercent: number;
}

export function calculateProfitMargin(input: {
  mode: ProfitMarginMode;
  cost: number;
  revenue: number;
  targetMarginPercent: number;
  targetMarkupPercent: number;
}): CalcOutcome<ProfitMarginOutput> {
  if (!Number.isFinite(input.cost) || input.cost < 0) {
    return { ok: false, error: "Cost cannot be negative." };
  }

  if (input.mode === "from-cost-revenue") {
    if (!Number.isFinite(input.revenue) || input.revenue <= 0) {
      return { ok: false, error: "Revenue / selling price must be greater than zero." };
    }
    const costD = new FinDecimal(input.cost);
    const revD = new FinDecimal(input.revenue);
    const profit = revD.minus(costD);
    const margin = profit.div(revD).times(100);
    const markup = costD.gt(0) ? profit.div(costD).times(100) : new FinDecimal(0);
    return {
      ok: true,
      data: {
        cost: input.cost,
        revenue: input.revenue,
        grossProfit: profit.toNumber(),
        grossMarginPercent: margin.toNumber(),
        markupPercent: markup.toNumber(),
      },
    };
  }

  if (input.mode === "from-cost-margin") {
    if (input.targetMarginPercent >= 100) {
      return { ok: false, error: "Gross margin cannot be 100% or higher when cost > 0." };
    }
    if (input.cost <= 0) {
      return { ok: false, error: "Cost must be greater than zero to derive selling price." };
    }
    const rev = new FinDecimal(input.cost).div(1 - input.targetMarginPercent / 100);
    const profit = rev.minus(input.cost);
    const markup = profit.div(input.cost).times(100);
    return {
      ok: true,
      data: {
        cost: input.cost,
        revenue: rev.toNumber(),
        grossProfit: profit.toNumber(),
        grossMarginPercent: input.targetMarginPercent,
        markupPercent: markup.toNumber(),
      },
    };
  }

  // from-cost-markup
  if (input.cost <= 0) {
    return { ok: false, error: "Cost must be greater than zero to derive selling price." };
  }
  const rev = new FinDecimal(input.cost).times(1 + input.targetMarkupPercent / 100);
  const profit = rev.minus(input.cost);
  const margin = rev.gt(0) ? profit.div(rev).times(100) : new FinDecimal(0);
  return {
    ok: true,
    data: {
      cost: input.cost,
      revenue: rev.toNumber(),
      grossProfit: profit.toNumber(),
      grossMarginPercent: margin.toNumber(),
      markupPercent: input.targetMarkupPercent,
    },
  };
}
