import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type IndiaFy = "2024-25" | "2025-26";
export type IndiaTaxRegime = "new" | "old";
export type IndiaAgeCategory = "below-60" | "senior-60-79" | "super-senior-80";

export interface IndiaTaxInput {
  financialYear: IndiaFy;
  regime: IndiaTaxRegime;
  ageCategory: IndiaAgeCategory;
  isSalaried: boolean;
  grossSalaryAndIncome: number;
  eligibleDeductions: number; // Applied only under Old Regime (e.g. 80C, 80D, HRA)
  taxAlreadyPaid: number;
}

export interface TaxSlabLine {
  slabLabel: string;
  ratePercent: number;
  taxableSlice: number;
  taxAmount: number;
}

export interface IndiaTaxOutput {
  standardDeduction: number;
  chapterViDeductions: number;
  taxableIncome: number;
  slabBreakdown: readonly TaxSlabLine[];
  baseTaxBeforeRebate: number;
  rebate87A: number;
  taxAfterRebate: number;
  surcharge: number;
  cess: number;
  totalEstimatedTax: number;
  netTaxPayable: number;
  effectiveTaxRatePercent: number;
}

interface SlabDef {
  upTo: number; // Infinity for top slab
  rate: number;
}

const NEW_SLABS_2024_25: readonly SlabDef[] = [
  { upTo: 300_000, rate: 0 },
  { upTo: 700_000, rate: 0.05 },
  { upTo: 1_000_000, rate: 0.1 },
  { upTo: 1_200_000, rate: 0.15 },
  { upTo: 1_500_000, rate: 0.2 },
  { upTo: Infinity, rate: 0.3 },
];

const NEW_SLABS_2025_26: readonly SlabDef[] = [
  { upTo: 400_000, rate: 0 },
  { upTo: 800_000, rate: 0.05 },
  { upTo: 1_200_000, rate: 0.1 },
  { upTo: 1_600_000, rate: 0.15 },
  { upTo: 2_000_000, rate: 0.2 },
  { upTo: 2_400_000, rate: 0.25 },
  { upTo: Infinity, rate: 0.3 },
];

function getOldSlabs(ageCategory: IndiaAgeCategory): readonly SlabDef[] {
  if (ageCategory === "super-senior-80") {
    return [
      { upTo: 500_000, rate: 0 },
      { upTo: 1_000_000, rate: 0.2 },
      { upTo: Infinity, rate: 0.3 },
    ];
  }
  if (ageCategory === "senior-60-79") {
    return [
      { upTo: 300_000, rate: 0 },
      { upTo: 500_000, rate: 0.05 },
      { upTo: 1_000_000, rate: 0.2 },
      { upTo: Infinity, rate: 0.3 },
    ];
  }
  return [
    { upTo: 250_000, rate: 0 },
    { upTo: 500_000, rate: 0.05 },
    { upTo: 1_000_000, rate: 0.2 },
    { upTo: Infinity, rate: 0.3 },
  ];
}

function computeSurcharge(
  taxAfterRebate: number,
  taxableIncome: number,
  regime: IndiaTaxRegime
): number {
  if (taxableIncome <= 5_000_000 || taxAfterRebate <= 0) return 0;
  let rate = 0;
  if (taxableIncome <= 10_000_000) rate = 0.1;
  else if (taxableIncome <= 20_000_000) rate = 0.15;
  else if (taxableIncome <= 50_000_000) rate = 0.25;
  else rate = regime === "new" ? 0.25 : 0.37;

  return taxAfterRebate * rate;
}

export function calculateIndiaIncomeTax(input: IndiaTaxInput): CalcOutcome<IndiaTaxOutput> {
  if (!Number.isFinite(input.grossSalaryAndIncome) || input.grossSalaryAndIncome < 0) {
    return { ok: false, error: "Gross income cannot be negative." };
  }
  if (!Number.isFinite(input.eligibleDeductions) || input.eligibleDeductions < 0) {
    return { ok: false, error: "Deductions cannot be negative." };
  }
  if (!Number.isFinite(input.taxAlreadyPaid) || input.taxAlreadyPaid < 0) {
    return { ok: false, error: "Tax already paid cannot be negative." };
  }

  const maxStdDed = input.isSalaried ? (input.regime === "new" ? 75_000 : 50_000) : 0;
  const standardDeduction = Math.min(input.grossSalaryAndIncome, maxStdDed);
  const chapterViDeductions =
    input.regime === "old"
      ? Math.min(
          input.eligibleDeductions,
          Math.max(0, input.grossSalaryAndIncome - standardDeduction)
        )
      : 0;

  const taxableIncome = Math.max(
    0,
    input.grossSalaryAndIncome - standardDeduction - chapterViDeductions
  );

  const slabs =
    input.regime === "new"
      ? input.financialYear === "2025-26"
        ? NEW_SLABS_2025_26
        : NEW_SLABS_2024_25
      : getOldSlabs(input.ageCategory);

  const breakdown: TaxSlabLine[] = [];
  let prevCap = 0;
  let baseTax = 0;

  for (const slab of slabs) {
    const slice = Math.max(0, Math.min(taxableIncome, slab.upTo) - prevCap);
    const taxAmount = slice * slab.rate;
    const fromL = (prevCap / 100_000).toFixed(1).replace(/\.0$/, "");
    const toL =
      slab.upTo === Infinity
        ? "Above"
        : `₹${(slab.upTo / 100_000).toFixed(1).replace(/\.0$/, "")}L`;
    breakdown.push({
      slabLabel: slab.upTo === Infinity ? `Above ₹${fromL}L` : `₹${fromL}L – ${toL}`,
      ratePercent: slab.rate * 100,
      taxableSlice: slice,
      taxAmount,
    });
    baseTax += taxAmount;
    prevCap = slab.upTo;
  }

  // Section 87A rebate + marginal relief where applicable
  let rebate87A = 0;
  let taxAfterRebate = baseTax;

  if (input.regime === "old") {
    if (taxableIncome <= 500_000) {
      rebate87A = Math.min(baseTax, 12_500);
      taxAfterRebate = Math.max(0, baseTax - rebate87A);
    }
  } else {
    const limit = input.financialYear === "2025-26" ? 1_200_000 : 700_000;
    const maxRebate = input.financialYear === "2025-26" ? 60_000 : 25_000;
    if (taxableIncome <= limit) {
      rebate87A = Math.min(baseTax, maxRebate);
      taxAfterRebate = 0;
    } else if (baseTax > taxableIncome - limit) {
      // Marginal relief near threshold so extra tax never exceeds income above limit
      const excessIncome = taxableIncome - limit;
      rebate87A = Math.max(0, baseTax - excessIncome);
      taxAfterRebate = excessIncome;
    }
  }

  const surcharge = computeSurcharge(taxAfterRebate, taxableIncome, input.regime);
  const cess = (taxAfterRebate + surcharge) * 0.04;
  const totalEstimatedTax = Math.round(taxAfterRebate + surcharge + cess);
  const netTaxPayable = totalEstimatedTax - input.taxAlreadyPaid;
  const effectiveTaxRatePercent =
    input.grossSalaryAndIncome > 0 ? (totalEstimatedTax / input.grossSalaryAndIncome) * 100 : 0;

  return {
    ok: true,
    data: {
      standardDeduction,
      chapterViDeductions,
      taxableIncome,
      slabBreakdown: breakdown,
      baseTaxBeforeRebate: baseTax,
      rebate87A,
      taxAfterRebate,
      surcharge,
      cess,
      totalEstimatedTax,
      netTaxPayable,
      effectiveTaxRatePercent,
    },
  };
}
