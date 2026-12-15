import type { ToolIconId } from "@/config/icons";

export type ConversionDomain =
  "mass" | "length" | "temperature" | "volume" | "digital-storage" | "time";

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  /** Factor to convert 1 unit into the domain's base unit (for linear domains). */
  toBaseFactor?: number;
}

export interface ConverterPairDefinition {
  slug: string;
  title: string;
  shortDescription: string;
  domain: ConversionDomain;
  defaultFromUnit: string;
  defaultToUnit: string;
  defaultValue: string;
  icon: ToolIconId;
  iconColor: string;
  precisionNote: string;
  units: readonly UnitDefinition[];
}

export const CONVERTER_PAIRS: readonly ConverterPairDefinition[] = [
  {
    slug: "kg-to-lbs",
    title: "Kilograms to Pounds",
    shortDescription: "Convert mass between kilograms (kg) and avoirdupois pounds (lbs).",
    domain: "mass",
    defaultFromUnit: "kg",
    defaultToUnit: "lbs",
    defaultValue: "10",
    icon: "weight",
    iconColor: "#0E7490",
    precisionNote:
      "Uses the exact international avoirdupois pound definition: 1 lb = 0.45359237 kg.",
    units: [
      { id: "kg", label: "Kilograms (kg)", symbol: "kg", toBaseFactor: 1 },
      { id: "lbs", label: "Pounds (lbs)", symbol: "lbs", toBaseFactor: 0.45359237 },
      { id: "g", label: "Grams (g)", symbol: "g", toBaseFactor: 0.001 },
      { id: "oz", label: "Ounces (oz)", symbol: "oz", toBaseFactor: 0.028349523125 },
    ],
  },
  {
    slug: "cm-to-inches",
    title: "Centimeters to Inches",
    shortDescription: "Convert length between centimeters (cm) and international inches (in).",
    domain: "length",
    defaultFromUnit: "cm",
    defaultToUnit: "in",
    defaultValue: "100",
    icon: "ruler",
    iconColor: "#2563EB",
    precisionNote: "Uses the exact international inch standard: 1 inch = 2.54 cm.",
    units: [
      { id: "cm", label: "Centimeters (cm)", symbol: "cm", toBaseFactor: 0.01 },
      { id: "in", label: "Inches (in)", symbol: "in", toBaseFactor: 0.0254 },
      { id: "mm", label: "Millimeters (mm)", symbol: "mm", toBaseFactor: 0.001 },
      { id: "m", label: "Meters (m)", symbol: "m", toBaseFactor: 1 },
    ],
  },
  {
    slug: "celsius-to-fahrenheit",
    title: "Celsius to Fahrenheit",
    shortDescription: "Convert absolute temperatures between Celsius, Fahrenheit, and Kelvin.",
    domain: "temperature",
    defaultFromUnit: "c",
    defaultToUnit: "f",
    defaultValue: "25",
    icon: "thermometer",
    iconColor: "#DC2626",
    precisionNote:
      "Converts absolute temperature points (°F = °C × 9/5 + 32, K = °C + 273.15), not temperature intervals.",
    units: [
      { id: "c", label: "Celsius (°C)", symbol: "°C" },
      { id: "f", label: "Fahrenheit (°F)", symbol: "°F" },
      { id: "k", label: "Kelvin (K)", symbol: "K" },
    ],
  },
  {
    slug: "feet-to-meters",
    title: "Feet to Meters",
    shortDescription: "Convert distance and height between international feet (ft) and meters (m).",
    domain: "length",
    defaultFromUnit: "ft",
    defaultToUnit: "m",
    defaultValue: "10",
    icon: "ruler",
    iconColor: "#7C3AED",
    precisionNote: "Uses the exact international foot definition: 1 ft = 0.3048 m.",
    units: [
      { id: "ft", label: "Feet (ft)", symbol: "ft", toBaseFactor: 0.3048 },
      { id: "m", label: "Meters (m)", symbol: "m", toBaseFactor: 1 },
      { id: "yd", label: "Yards (yd)", symbol: "yd", toBaseFactor: 0.9144 },
      { id: "in", label: "Inches (in)", symbol: "in", toBaseFactor: 0.0254 },
    ],
  },
  {
    slug: "liters-to-gallons",
    title: "Liters to Gallons",
    shortDescription: "Convert liquid volume between liters, US gallons, and UK Imperial gallons.",
    domain: "volume",
    defaultFromUnit: "l",
    defaultToUnit: "us-gal",
    defaultValue: "10",
    icon: "droplets",
    iconColor: "#0369A1",
    precisionNote:
      "Explicitly separates US liquid gallons (3.785411784 L) from UK Imperial gallons (4.54609 L).",
    units: [
      { id: "l", label: "Liters (L)", symbol: "L", toBaseFactor: 1 },
      {
        id: "us-gal",
        label: "US Liquid Gallons (US gal)",
        symbol: "US gal",
        toBaseFactor: 3.785411784,
      },
      {
        id: "imp-gal",
        label: "Imperial Gallons (UK gal)",
        symbol: "UK gal",
        toBaseFactor: 4.54609,
      },
      { id: "ml", label: "Milliliters (mL)", symbol: "mL", toBaseFactor: 0.001 },
    ],
  },
  {
    slug: "km-to-miles",
    title: "Kilometers to Miles",
    shortDescription: "Convert road and travel distances between kilometers (km) and miles (mi).",
    domain: "length",
    defaultFromUnit: "km",
    defaultToUnit: "mi",
    defaultValue: "10",
    icon: "route",
    iconColor: "#15803D",
    precisionNote: "Uses the exact international mile definition: 1 mile = 1,609.344 meters.",
    units: [
      { id: "km", label: "Kilometers (km)", symbol: "km", toBaseFactor: 1000 },
      { id: "mi", label: "Miles (mi)", symbol: "mi", toBaseFactor: 1609.344 },
      { id: "m", label: "Meters (m)", symbol: "m", toBaseFactor: 1 },
      { id: "nmi", label: "Nautical Miles (nmi)", symbol: "nmi", toBaseFactor: 1852 },
    ],
  },
  {
    slug: "mb-to-gb",
    title: "MB to GB",
    shortDescription:
      "Convert digital storage in SI decimal (MB/GB) and IEC binary (MiB/GiB) units.",
    domain: "digital-storage",
    defaultFromUnit: "mb",
    defaultToUnit: "gb",
    defaultValue: "1024",
    icon: "hard-drive",
    iconColor: "#4F46E5",
    precisionNote:
      "Distinguishes SI decimal units (1 GB = 1,000 MB) from IEC binary units (1 GiB = 1,024 MiB).",
    units: [
      { id: "mb", label: "Megabytes — Decimal (MB, 10⁶ B)", symbol: "MB", toBaseFactor: 1_000_000 },
      {
        id: "gb",
        label: "Gigabytes — Decimal (GB, 10⁹ B)",
        symbol: "GB",
        toBaseFactor: 1_000_000_000,
      },
      {
        id: "mib",
        label: "Mebibytes — Binary (MiB, 2²⁰ B)",
        symbol: "MiB",
        toBaseFactor: 1_048_576,
      },
      {
        id: "gib",
        label: "Gibibytes — Binary (GiB, 2³⁰ B)",
        symbol: "GiB",
        toBaseFactor: 1_073_741_824,
      },
    ],
  },
  {
    slug: "hours-to-minutes",
    title: "Hours to Minutes",
    shortDescription: "Convert time durations between hours, minutes, seconds, and days.",
    domain: "time",
    defaultFromUnit: "hr",
    defaultToUnit: "min",
    defaultValue: "2.5",
    icon: "clock",
    iconColor: "#DB2777",
    precisionNote: "Standard SI time equivalents: 1 hour = 60 minutes = 3,600 seconds.",
    units: [
      { id: "hr", label: "Hours (hr)", symbol: "hr", toBaseFactor: 3600 },
      { id: "min", label: "Minutes (min)", symbol: "min", toBaseFactor: 60 },
      { id: "sec", label: "Seconds (s)", symbol: "s", toBaseFactor: 1 },
      { id: "day", label: "Days (d)", symbol: "d", toBaseFactor: 86400 },
    ],
  },
] as const;

export function getConverterBySlug(slug: string): ConverterPairDefinition | undefined {
  return CONVERTER_PAIRS.find((pair) => pair.slug === slug);
}
