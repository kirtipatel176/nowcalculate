import Decimal from "decimal.js";
import { normalizePlainDecimal } from "@/calculators/core/basic-calculator";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import { getConverterBySlug } from "@/data/conversions";

export interface UnitConversionOutput {
  value: number;
  formatted: string;
  fromSymbol: string;
  toSymbol: string;
}

function formatConvertedDecimal(value: Decimal, precision?: number): string {
  if (precision !== undefined && Number.isInteger(precision) && precision >= 0 && precision <= 10) {
    return value.toDecimalPlaces(precision, Decimal.ROUND_HALF_UP).toFixed(precision);
  }
  return normalizePlainDecimal(value);
}

function convertAbsoluteTemperature(value: Decimal, fromUnit: string, toUnit: string): Decimal {
  if (fromUnit === toUnit) {
    return value;
  }
  let celsius: Decimal;
  if (fromUnit === "c") {
    celsius = value;
  } else if (fromUnit === "f") {
    celsius = value.minus(32).times(5).div(9);
  } else if (fromUnit === "k") {
    celsius = value.minus(273.15);
  } else {
    throw new Error("Unsupported temperature unit.");
  }

  if (toUnit === "c") {
    return celsius;
  }
  if (toUnit === "f") {
    return celsius.times(9).div(5).plus(32);
  }
  if (toUnit === "k") {
    return celsius.plus(273.15);
  }
  throw new Error("Unsupported temperature unit.");
}

function convertTemperatureDifference(value: Decimal, fromUnit: string, toUnit: string): Decimal {
  if (fromUnit === toUnit) {
    return value;
  }
  // 1 Δ°C = 1 ΔK = 9/5 Δ°F
  let deltaC: Decimal;
  if (fromUnit === "c" || fromUnit === "k") {
    deltaC = value;
  } else if (fromUnit === "f") {
    deltaC = value.times(5).div(9);
  } else {
    throw new Error("Unsupported temperature unit.");
  }

  if (toUnit === "c" || toUnit === "k") {
    return deltaC;
  }
  if (toUnit === "f") {
    return deltaC.times(9).div(5);
  }
  throw new Error("Unsupported temperature unit.");
}

export function convertUnitValue(input: {
  pairSlug: string;
  rawValue: number;
  fromUnitId: string;
  toUnitId: string;
  precision?: number;
  temperatureMode?: "absolute" | "difference";
}): CalcOutcome<UnitConversionOutput> {
  const pair = getConverterBySlug(input.pairSlug);
  if (!pair) {
    return { ok: false, error: "Converter not found." };
  }
  if (!Number.isFinite(input.rawValue)) {
    return { ok: false, error: "Enter a valid number to convert." };
  }

  const fromUnit = pair.units.find((u) => u.id === input.fromUnitId);
  const toUnit = pair.units.find((u) => u.id === input.toUnitId);
  if (!fromUnit || !toUnit) {
    return { ok: false, error: "Select valid source and target units." };
  }

  const decInput = new Decimal(input.rawValue);

  if (pair.domain === "mass" && decInput.lt(0)) {
    return { ok: false, error: "Physical mass cannot be negative." };
  }

  if (pair.domain === "temperature") {
    const tempMode = input.temperatureMode ?? "absolute";
    if (tempMode === "difference") {
      const converted = convertTemperatureDifference(decInput, fromUnit.id, toUnit.id);
      return {
        ok: true,
        data: {
          value: converted.toNumber(),
          formatted: formatConvertedDecimal(converted, input.precision),
          fromSymbol: `Δ${fromUnit.symbol}`,
          toSymbol: `Δ${toUnit.symbol}`,
        },
      };
    }

    const converted = convertAbsoluteTemperature(decInput, fromUnit.id, toUnit.id);
    if (
      (fromUnit.id === "k" && decInput.lt(0)) ||
      (fromUnit.id === "c" && decInput.lt(-273.15)) ||
      (fromUnit.id === "f" && decInput.lt(-459.67)) ||
      (toUnit.id === "k" && converted.lt(0))
    ) {
      return {
        ok: false,
        error: "Absolute temperature cannot be below absolute zero (0 K / −273.15°C / −459.67°F).",
      };
    }
    return {
      ok: true,
      data: {
        value: converted.toNumber(),
        formatted: formatConvertedDecimal(converted, input.precision),
        fromSymbol: fromUnit.symbol,
        toSymbol: toUnit.symbol,
      },
    };
  }

  if (!fromUnit.toBaseFactor || !toUnit.toBaseFactor) {
    return { ok: false, error: "Missing conversion factor." };
  }

  const baseValue = decInput.times(fromUnit.toBaseFactor);
  const converted = baseValue.div(toUnit.toBaseFactor);

  return {
    ok: true,
    data: {
      value: converted.toNumber(),
      formatted: formatConvertedDecimal(converted, input.precision),
      fromSymbol: fromUnit.symbol,
      toSymbol: toUnit.symbol,
    },
  };
}
