import {
  calculateGeometricArea,
  squareMetersToUnit,
  type LengthUnit,
} from "@/calculators/mathematics/geometry";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type RoomShape = "rectangle" | "triangle" | "circle";

export interface RoomAreaEntry {
  name: string;
  shape: RoomShape;
  length: number;
  width: number;
  radius: number;
  excludedArea?: number;
}

export interface SquareFootageInput {
  unit: LengthUnit;
  rooms: readonly RoomAreaEntry[];
  wastePercent: number;
  costPerSqUnit: number;
  costUnit: "sqft" | "sqm";
}

export interface SquareFootageOutput {
  grossAreaInUnit: number;
  excludedAreaInUnit: number;
  netAreaInUnit: number;
  sqFeet: number;
  sqMeters: number;
  sqYards: number;
  sqFeetWithWaste: number;
  sqMetersWithWaste: number;
  estimatedCost: number;
}

export function calculateSquareFootage(
  input: SquareFootageInput
): CalcOutcome<SquareFootageOutput> {
  if (input.rooms.length === 0) {
    return { ok: false, error: "Add at least one room or area." };
  }
  if (!Number.isFinite(input.wastePercent) || input.wastePercent < 0 || input.wastePercent > 100) {
    return { ok: false, error: "Waste percentage must be between 0% and 100%." };
  }
  if (!Number.isFinite(input.costPerSqUnit) || input.costPerSqUnit < 0) {
    return { ok: false, error: "Cost per square unit cannot be negative." };
  }

  let grossAreaInUnit = 0;
  let excludedAreaInUnit = 0;

  for (const room of input.rooms) {
    const excluded = room.excludedArea ?? 0;
    if (excluded < 0 || !Number.isFinite(excluded)) {
      return { ok: false, error: "Excluded area cannot be negative." };
    }
    const geoRes = calculateGeometricArea({
      shape: room.shape,
      unit: input.unit,
      a: room.shape === "rectangle" ? room.length : undefined,
      b:
        room.shape === "rectangle"
          ? room.width
          : room.shape === "triangle"
            ? room.length
            : undefined,
      h: room.shape === "triangle" ? room.width : undefined,
      r: room.shape === "circle" ? room.radius : undefined,
    });
    if (!geoRes.ok) {
      return { ok: false, error: `${room.name || "Area"}: ${geoRes.error}` };
    }
    grossAreaInUnit += geoRes.data.areaInUnit;
    excludedAreaInUnit += excluded;
  }

  const netAreaInUnit = grossAreaInUnit - excludedAreaInUnit;
  if (netAreaInUnit <= 0) {
    return { ok: false, error: "Excluded area cannot exceed total gross floor area." };
  }

  const netGeo = calculateGeometricArea({
    shape: "rectangle",
    unit: input.unit,
    a: netAreaInUnit,
    b: 1,
  });
  if (!netGeo.ok) return netGeo;

  const converted = squareMetersToUnit(netGeo.data.sqMeters);
  const wasteFactor = 1 + input.wastePercent / 100;
  const sqFeetWithWaste = converted.sqFeet * wasteFactor;
  const sqMetersWithWaste = converted.sqMeters * wasteFactor;

  const estimatedCost =
    input.costUnit === "sqft"
      ? sqFeetWithWaste * input.costPerSqUnit
      : sqMetersWithWaste * input.costPerSqUnit;

  return {
    ok: true,
    data: {
      grossAreaInUnit,
      excludedAreaInUnit,
      netAreaInUnit,
      sqFeet: converted.sqFeet,
      sqMeters: converted.sqMeters,
      sqYards: converted.sqYards,
      sqFeetWithWaste,
      sqMetersWithWaste,
      estimatedCost,
    },
  };
}
