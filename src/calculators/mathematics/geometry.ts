import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type LengthUnit = "m" | "cm" | "mm" | "km" | "ft" | "in" | "yd";

/** Exact conversion factors to meters */
export const LENGTH_TO_METERS: Record<LengthUnit, number> = {
  m: 1,
  cm: 0.01,
  mm: 0.001,
  km: 1000,
  ft: 0.3048,
  in: 0.0254,
  yd: 0.9144,
};

export function toMeters(value: number, unit: LengthUnit): number {
  return value * LENGTH_TO_METERS[unit];
}

export function squareMetersToUnit(areaM2: number): {
  sqMeters: number;
  sqFeet: number;
  sqInches: number;
  sqYards: number;
  sqCentimeters: number;
  acres: number;
  hectares: number;
} {
  return {
    sqMeters: areaM2,
    sqFeet: areaM2 / (0.3048 * 0.3048),
    sqInches: areaM2 / (0.0254 * 0.0254),
    sqYards: areaM2 / (0.9144 * 0.9144),
    sqCentimeters: areaM2 * 10000,
    acres: areaM2 / 4046.8564224,
    hectares: areaM2 / 10000,
  };
}

export function cubicMetersToUnit(volM3: number): {
  cubicMeters: number;
  cubicFeet: number;
  cubicInches: number;
  cubicYards: number;
  cubicCentimeters: number;
  liters: number;
  usGallons: number;
} {
  return {
    cubicMeters: volM3,
    cubicFeet: volM3 / Math.pow(0.3048, 3),
    cubicInches: volM3 / Math.pow(0.0254, 3),
    cubicYards: volM3 / Math.pow(0.9144, 3),
    cubicCentimeters: volM3 * 1_000_000,
    liters: volM3 * 1000,
    usGallons: (volM3 * 1000) / 3.785411784,
  };
}

export type AreaShape =
  "square" | "rectangle" | "triangle" | "circle" | "trapezoid" | "parallelogram" | "ellipse";

export interface AreaInput {
  shape: AreaShape;
  unit: LengthUnit;
  a?: number;
  b?: number;
  h?: number;
  r?: number;
}

export interface AreaOutput {
  areaInUnit: number;
  sqMeters: number;
  sqFeet: number;
  sqInches: number;
  sqYards: number;
  sqCentimeters: number;
  acres: number;
  hectares: number;
}

export function calculateGeometricArea(input: AreaInput): CalcOutcome<AreaOutput> {
  const positive = (v: number | undefined): v is number =>
    typeof v === "number" && Number.isFinite(v) && v > 0;

  let areaInUnit = 0;
  switch (input.shape) {
    case "square":
      if (!positive(input.a)) return { ok: false, error: "Side length must be positive." };
      areaInUnit = input.a * input.a;
      break;
    case "rectangle":
      if (!positive(input.a) || !positive(input.b))
        return { ok: false, error: "Length and width must be positive." };
      areaInUnit = input.a * input.b;
      break;
    case "triangle":
      if (!positive(input.b) || !positive(input.h))
        return { ok: false, error: "Base and height must be positive." };
      areaInUnit = 0.5 * input.b * input.h;
      break;
    case "circle":
      if (!positive(input.r)) return { ok: false, error: "Radius must be positive." };
      areaInUnit = Math.PI * input.r * input.r;
      break;
    case "trapezoid":
      if (!positive(input.a) || !positive(input.b) || !positive(input.h))
        return { ok: false, error: "Both parallel sides and height must be positive." };
      areaInUnit = ((input.a + input.b) / 2) * input.h;
      break;
    case "parallelogram":
      if (!positive(input.b) || !positive(input.h))
        return { ok: false, error: "Base and vertical height must be positive." };
      areaInUnit = input.b * input.h;
      break;
    case "ellipse":
      if (!positive(input.a) || !positive(input.b))
        return { ok: false, error: "Semi-major and semi-minor axes must be positive." };
      areaInUnit = Math.PI * input.a * input.b;
      break;
  }

  const linearFactor = LENGTH_TO_METERS[input.unit];
  const areaM2 = areaInUnit * linearFactor * linearFactor;
  return {
    ok: true,
    data: {
      areaInUnit,
      ...squareMetersToUnit(areaM2),
    },
  };
}

export type VolumeShape =
  | "cube"
  | "rectangular-prism"
  | "cylinder"
  | "sphere"
  | "cone"
  | "hemisphere"
  | "pyramid"
  | "triangular-prism";

export interface VolumeInput {
  shape: VolumeShape;
  unit: LengthUnit;
  a?: number;
  b?: number;
  h?: number;
  r?: number;
}

export interface VolumeOutput {
  volumeInUnit: number;
  surfaceAreaInUnit?: number;
  cubicMeters: number;
  cubicFeet: number;
  cubicInches: number;
  cubicYards: number;
  cubicCentimeters: number;
  liters: number;
  usGallons: number;
}

export function calculateVolume(input: VolumeInput): CalcOutcome<VolumeOutput> {
  const positive = (v: number | undefined): v is number =>
    typeof v === "number" && Number.isFinite(v) && v > 0;

  let volumeInUnit = 0;
  let surfaceAreaInUnit: number | undefined;

  switch (input.shape) {
    case "cube":
      if (!positive(input.a)) return { ok: false, error: "Edge length must be positive." };
      volumeInUnit = Math.pow(input.a, 3);
      surfaceAreaInUnit = 6 * input.a * input.a;
      break;
    case "rectangular-prism":
      if (!positive(input.a) || !positive(input.b) || !positive(input.h))
        return { ok: false, error: "Length, width, and height must be positive." };
      volumeInUnit = input.a * input.b * input.h;
      surfaceAreaInUnit = 2 * (input.a * input.b + input.b * input.h + input.a * input.h);
      break;
    case "cylinder":
      if (!positive(input.r) || !positive(input.h))
        return { ok: false, error: "Radius and height must be positive." };
      volumeInUnit = Math.PI * input.r * input.r * input.h;
      surfaceAreaInUnit = 2 * Math.PI * input.r * (input.r + input.h);
      break;
    case "sphere":
      if (!positive(input.r)) return { ok: false, error: "Radius must be positive." };
      volumeInUnit = (4 / 3) * Math.PI * Math.pow(input.r, 3);
      surfaceAreaInUnit = 4 * Math.PI * input.r * input.r;
      break;
    case "cone":
      if (!positive(input.r) || !positive(input.h))
        return { ok: false, error: "Radius and height must be positive." };
      volumeInUnit = (1 / 3) * Math.PI * input.r * input.r * input.h;
      surfaceAreaInUnit =
        Math.PI * input.r * (input.r + Math.sqrt(input.h * input.h + input.r * input.r));
      break;
    case "hemisphere":
      if (!positive(input.r)) return { ok: false, error: "Radius must be positive." };
      volumeInUnit = (2 / 3) * Math.PI * Math.pow(input.r, 3);
      surfaceAreaInUnit = 3 * Math.PI * input.r * input.r;
      break;
    case "pyramid":
      if (!positive(input.a) || !positive(input.b) || !positive(input.h))
        return { ok: false, error: "Base length, base width, and height must be positive." };
      volumeInUnit = (input.a * input.b * input.h) / 3;
      break;
    case "triangular-prism":
      // a = triangle base, b = triangle height, h = prism length
      if (!positive(input.a) || !positive(input.b) || !positive(input.h))
        return {
          ok: false,
          error: "Triangle base, triangle height, and prism length must be positive.",
        };
      volumeInUnit = 0.5 * input.a * input.b * input.h;
      break;
  }

  const factor = LENGTH_TO_METERS[input.unit];
  const volM3 = volumeInUnit * Math.pow(factor, 3);
  return {
    ok: true,
    data: {
      volumeInUnit,
      surfaceAreaInUnit,
      ...cubicMetersToUnit(volM3),
    },
  };
}
