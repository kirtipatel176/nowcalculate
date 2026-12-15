import { calculateVolume, type LengthUnit } from "@/calculators/mathematics/geometry";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type ConcreteStructureType = "slab" | "footing" | "column";

export interface ConcreteInput {
  structureType: ConcreteStructureType;
  unit: LengthUnit;
  length: number;
  width: number;
  depthOrHeight: number;
  diameter: number;
  quantity: number;
  wastePercent: number;
  costPerCubicYard: number;
  bagYieldCubicFeet: number; // Manufacturer-supplied yield per bag (e.g. 0.60 ft³ for 80 lb bag)
}

export interface ConcreteOutput {
  netCubicMeters: number;
  netCubicFeet: number;
  netCubicYards: number;
  withWasteCubicMeters: number;
  withWasteCubicFeet: number;
  withWasteCubicYards: number;
  estimatedBags: number | null;
  estimatedCost: number;
}

export function calculateConcrete(input: ConcreteInput): CalcOutcome<ConcreteOutput> {
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 10000) {
    return { ok: false, error: "Quantity must be an integer between 1 and 10,000." };
  }
  if (!Number.isFinite(input.wastePercent) || input.wastePercent < 0 || input.wastePercent > 100) {
    return { ok: false, error: "Waste allowance must be between 0% and 100%." };
  }
  if (input.costPerCubicYard < 0 || input.bagYieldCubicFeet < 0) {
    return { ok: false, error: "Cost and bag yield cannot be negative." };
  }

  const volRes =
    input.structureType === "column"
      ? calculateVolume({
          shape: "cylinder",
          unit: input.unit,
          r: input.diameter / 2,
          h: input.depthOrHeight,
        })
      : calculateVolume({
          shape: "rectangular-prism",
          unit: input.unit,
          a: input.length,
          b: input.width,
          h: input.depthOrHeight,
        });

  if (!volRes.ok) return volRes;

  const netM3 = volRes.data.cubicMeters * input.quantity;
  const netFt3 = volRes.data.cubicFeet * input.quantity;
  const netYd3 = volRes.data.cubicYards * input.quantity;

  const factor = 1 + input.wastePercent / 100;
  const withWasteM3 = netM3 * factor;
  const withWasteFt3 = netFt3 * factor;
  const withWasteYd3 = netYd3 * factor;

  const estimatedBags =
    input.bagYieldCubicFeet > 0 ? Math.ceil(withWasteFt3 / input.bagYieldCubicFeet) : null;

  return {
    ok: true,
    data: {
      netCubicMeters: netM3,
      netCubicFeet: netFt3,
      netCubicYards: netYd3,
      withWasteCubicMeters: withWasteM3,
      withWasteCubicFeet: withWasteFt3,
      withWasteCubicYards: withWasteYd3,
      estimatedBags,
      estimatedCost: withWasteYd3 * input.costPerCubicYard,
    },
  };
}
