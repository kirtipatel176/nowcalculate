import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type DistanceUnit = "km" | "miles";
export type EfficiencyUnit = "km-per-l" | "l-per-100km" | "mpg-us" | "mpg-imp";
export type FuelPriceUnit = "per-liter" | "per-us-gallon" | "per-imp-gallon";

const MI_TO_KM = 1.609344;
const US_GAL_TO_L = 3.785411784;
const IMP_GAL_TO_L = 4.54609;

export interface FuelCostInput {
  distance: number;
  distanceUnit: DistanceUnit;
  efficiency: number;
  efficiencyUnit: EfficiencyUnit;
  fuelPrice: number;
  fuelPriceUnit: FuelPriceUnit;
  roundTrip: boolean;
  tripsCount: number;
}

export interface FuelCostOutput {
  totalDistanceKm: number;
  totalDistanceMiles: number;
  fuelRequiredLiters: number;
  fuelRequiredUsGallons: number;
  totalFuelCost: number;
  costPerKm: number;
  costPerMile: number;
}

export function calculateFuelCost(input: FuelCostInput): CalcOutcome<FuelCostOutput> {
  if (!Number.isFinite(input.distance) || input.distance <= 0) {
    return { ok: false, error: "Distance must be greater than zero." };
  }
  if (!Number.isFinite(input.efficiency) || input.efficiency <= 0) {
    return { ok: false, error: "Fuel efficiency / consumption must be greater than zero." };
  }
  if (!Number.isFinite(input.fuelPrice) || input.fuelPrice < 0) {
    return { ok: false, error: "Fuel price cannot be negative." };
  }
  if (!Number.isInteger(input.tripsCount) || input.tripsCount < 1 || input.tripsCount > 10000) {
    return { ok: false, error: "Number of trips must be an integer between 1 and 10,000." };
  }

  const tripMultiplier = (input.roundTrip ? 2 : 1) * input.tripsCount;
  const distKm =
    (input.distanceUnit === "km" ? input.distance : input.distance * MI_TO_KM) * tripMultiplier;
  const distMiles = distKm / MI_TO_KM;

  let liters = 0;
  switch (input.efficiencyUnit) {
    case "km-per-l":
      liters = distKm / input.efficiency;
      break;
    case "l-per-100km":
      liters = (distKm * input.efficiency) / 100;
      break;
    case "mpg-us":
      liters = (distMiles / input.efficiency) * US_GAL_TO_L;
      break;
    case "mpg-imp":
      liters = (distMiles / input.efficiency) * IMP_GAL_TO_L;
      break;
  }

  const pricePerLiter =
    input.fuelPriceUnit === "per-liter"
      ? input.fuelPrice
      : input.fuelPriceUnit === "per-us-gallon"
        ? input.fuelPrice / US_GAL_TO_L
        : input.fuelPrice / IMP_GAL_TO_L;

  const totalCost = liters * pricePerLiter;

  return {
    ok: true,
    data: {
      totalDistanceKm: distKm,
      totalDistanceMiles: distMiles,
      fuelRequiredLiters: liters,
      fuelRequiredUsGallons: liters / US_GAL_TO_L,
      totalFuelCost: totalCost,
      costPerKm: totalCost / distKm,
      costPerMile: totalCost / distMiles,
    },
  };
}
