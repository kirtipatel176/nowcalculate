"use client";

import { useState } from "react";
import { ArrowLeftRight, Flame, Snowflake, Thermometer } from "lucide-react";
import { convertUnitValue } from "@/calculators/converters/unit-converter";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorModeSelector,
  CalculatorToolbar,
} from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { SecondaryButton } from "@/components/shared/buttons";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { ToolIcon } from "@/components/shared/tool-icon";
import { UnitSelect } from "@/components/shared/unit-select";
import type { ConverterPairDefinition } from "@/data/conversions";
import { validateNumericInput } from "@/lib/validation/numeric";
import type { CalculationStepItem } from "@/types/calculator";

interface UnitConverterWidgetProps {
  pair: ConverterPairDefinition;
  criticalNotice?: string;
}

function buildConversionSteps(
  pair: ConverterPairDefinition,
  rawValue: number,
  fromId: string,
  toId: string,
  formattedOut: string,
  temperatureMode: "absolute" | "difference"
): CalculationStepItem[] {
  const fromUnit = pair.units.find((u) => u.id === fromId);
  const toUnit = pair.units.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) {
    return [];
  }

  if (pair.domain === "temperature") {
    return [
      {
        label: temperatureMode === "difference" ? "Temperature difference" : "Input reading",
        expression: `${rawValue} ${fromUnit.symbol}`,
      },
      { label: "Scale conversion rule", expression: `${fromUnit.symbol} → ${toUnit.symbol}` },
      { label: "Converted value", expression: `${formattedOut} ${toUnit.symbol}` },
    ];
  }

  const fromFactor = fromUnit.toBaseFactor ?? 1;
  const toFactor = toUnit.toBaseFactor ?? 1;
  return [
    { label: "Source value", expression: `${rawValue} ${fromUnit.symbol}` },
    {
      label: "Exact factor ratio",
      expression: `${rawValue} × ${fromFactor} ÷ ${toFactor}`,
    },
    { label: "Result", expression: `${formattedOut} ${toUnit.symbol}` },
  ];
}

function toCelsiusReading(value: number, unitId: string): number {
  if (unitId === "f") return ((value - 32) * 5) / 9;
  if (unitId === "k") return value - 273.15;
  return value;
}

function getThermalBand(celsius: number): {
  label: string;
  tone: "primary" | "positive" | "negative";
  badgeStyle: { backgroundColor: string; color: string; borderColor: string };
  Icon: typeof Thermometer;
} {
  if (celsius <= 0) {
    return {
      label: "Freezing / Cold",
      tone: "primary",
      badgeStyle: {
        backgroundColor: "var(--color-selected-bg)",
        color: "var(--color-primary)",
        borderColor: "#BFDBFE",
      },
      Icon: Snowflake,
    };
  }
  if (celsius < 30) {
    return {
      label: "Mild / Normal",
      tone: "positive",
      badgeStyle: {
        backgroundColor: "#DCFCE7",
        color: "var(--color-success)",
        borderColor: "#BBF7D0",
      },
      Icon: Thermometer,
    };
  }
  return {
    label: "Warm / Hot",
    tone: "negative",
    badgeStyle: {
      backgroundColor: "var(--color-error-bg)",
      color: "var(--color-error)",
      borderColor: "#FECACA",
    },
    Icon: Flame,
  };
}

const TEMPERATURE_PRESETS = [
  { label: "0 °C", hint: "Freezing", value: "0" },
  { label: "20 °C", hint: "Room", value: "20" },
  { label: "37 °C", hint: "Body", value: "37" },
  { label: "100 °C", hint: "Boiling", value: "100" },
] as const;

export function UnitConverterWidget({ pair, criticalNotice }: UnitConverterWidgetProps) {
  const [fromUnit, setFromUnit] = useState(pair.defaultFromUnit);
  const [toUnit, setToUnit] = useState(pair.defaultToUnit);
  const [precisionStr, setPrecisionStr] = useState("auto");
  const [storageStandard, setStorageStandard] = useState<"decimal" | "binary">("decimal");
  const [temperatureMode, setTemperatureMode] = useState<"absolute" | "difference">("absolute");

  // Two-way editable fields tracking last edited direction to prevent recursive updates
  const initialConversion = convertUnitValue({
    pairSlug: pair.slug,
    rawValue: Number(pair.defaultValue),
    fromUnitId: pair.defaultFromUnit,
    toUnitId: pair.defaultToUnit,
  });

  const [sourceStr, setSourceStr] = useState(pair.defaultValue);
  const [targetStr, setTargetStr] = useState(
    initialConversion.ok ? initialConversion.data.formatted : ""
  );
  const [lastEdited, setLastEdited] = useState<"source" | "target">("source");

  // Optional helpers for feet+inches and hours+minutes
  const [helperA, setHelperA] = useState("");
  const [helperB, setHelperB] = useState("");

  const precision = precisionStr === "auto" ? undefined : Number(precisionStr);
  const allowNegative = pair.domain === "temperature";

  const activeUnits =
    pair.slug === "mb-to-gb"
      ? pair.units.filter((u) =>
          storageStandard === "decimal"
            ? u.id === "mb" || u.id === "gb"
            : u.id === "mib" || u.id === "gib"
        )
      : pair.units;

  const options = activeUnits.map((u) => ({ value: u.id, label: u.label }));

  const activeValidation = validateNumericInput(lastEdited === "source" ? sourceStr : targetStr, {
    required: true,
    allowDecimal: true,
    allowNegative,
    label: lastEdited === "source" ? "Source value" : "Target value",
  });

  const conversion =
    activeValidation.valid && activeValidation.value !== null
      ? convertUnitValue({
          pairSlug: pair.slug,
          rawValue: activeValidation.value,
          fromUnitId: lastEdited === "source" ? fromUnit : toUnit,
          toUnitId: lastEdited === "source" ? toUnit : fromUnit,
          precision,
          temperatureMode,
        })
      : null;

  function recomputeOther(
    rawVal: string,
    edited: "source" | "target",
    nextFrom: string,
    nextTo: string,
    nextPrec: number | undefined,
    nextTempMode: "absolute" | "difference"
  ) {
    const val = validateNumericInput(rawVal, {
      required: true,
      allowDecimal: true,
      allowNegative,
      label: "Value",
    });
    if (!val.valid || val.value === null) {
      if (edited === "source") setTargetStr("");
      else setSourceStr("");
      return;
    }
    const res = convertUnitValue({
      pairSlug: pair.slug,
      rawValue: val.value,
      fromUnitId: edited === "source" ? nextFrom : nextTo,
      toUnitId: edited === "source" ? nextTo : nextFrom,
      precision: nextPrec,
      temperatureMode: nextTempMode,
    });
    if (res.ok) {
      if (edited === "source") setTargetStr(res.data.formatted);
      else setSourceStr(res.data.formatted);
    }
  }

  function handleSourceChange(next: string) {
    setLastEdited("source");
    setSourceStr(next);
    recomputeOther(next, "source", fromUnit, toUnit, precision, temperatureMode);
  }

  function handleTargetChange(next: string) {
    setLastEdited("target");
    setTargetStr(next);
    recomputeOther(next, "target", fromUnit, toUnit, precision, temperatureMode);
  }

  function handleSwap() {
    const nextFrom = toUnit;
    const nextTo = fromUnit;
    setFromUnit(nextFrom);
    setToUnit(nextTo);
    setSourceStr(targetStr);
    setTargetStr(sourceStr);
    setLastEdited("source");
  }

  function handleReset() {
    const resetFrom = pair.defaultFromUnit;
    const resetTo = pair.defaultToUnit;
    setStorageStandard("decimal");
    setTemperatureMode("absolute");
    setPrecisionStr("auto");
    setFromUnit(resetFrom);
    setToUnit(resetTo);
    setSourceStr(pair.defaultValue);
    setLastEdited("source");
    setHelperA("");
    setHelperB("");
    recomputeOther(pair.defaultValue, "source", resetFrom, resetTo, undefined, "absolute");
  }

  function handleStorageStandardChange(nextStd: "decimal" | "binary") {
    setStorageStandard(nextStd);
    const nextFrom = nextStd === "decimal" ? "mb" : "mib";
    const nextTo = nextStd === "decimal" ? "gb" : "gib";
    setFromUnit(nextFrom);
    setToUnit(nextTo);
    setLastEdited("source");
    recomputeOther(sourceStr, "source", nextFrom, nextTo, precision, temperatureMode);
  }

  function handleCompoundHelperChange(nextA: string, nextB: string) {
    setHelperA(nextA);
    setHelperB(nextB);
    const numA = Number(nextA || "0");
    const numB = Number(nextB || "0");
    if (!Number.isFinite(numA) || !Number.isFinite(numB)) return;
    if (pair.slug === "feet-to-meters") {
      const totalFeet = numA + numB / 12;
      setFromUnit("ft");
      setToUnit("m");
      const raw = String(totalFeet);
      setLastEdited("source");
      setSourceStr(raw);
      recomputeOther(raw, "source", "ft", "m", precision, temperatureMode);
    } else if (pair.slug === "hours-to-minutes") {
      const totalMinutes = numA * 60 + numB;
      setFromUnit("min");
      setToUnit("hr");
      const raw = String(totalMinutes);
      setLastEdited("source");
      setSourceStr(raw);
      recomputeOther(raw, "source", "min", "hr", precision, temperatureMode);
    }
  }

  const fromUnitObj = pair.units.find((u) => u.id === fromUnit);
  const toUnitObj = pair.units.find((u) => u.id === toUnit);

  const displayTargetValue = lastEdited === "source" ? targetStr : sourceStr;
  const displayTargetSymbol =
    lastEdited === "source" ? (toUnitObj?.symbol ?? "") : (fromUnitObj?.symbol ?? "");

  const steps =
    conversion && conversion.ok && activeValidation.value !== null
      ? buildConversionSteps(
          pair,
          activeValidation.value,
          lastEdited === "source" ? fromUnit : toUnit,
          lastEdited === "source" ? toUnit : fromUnit,
          conversion.data.formatted,
          temperatureMode
        )
      : [];

  const isTempAbsolute =
    pair.domain === "temperature" &&
    temperatureMode === "absolute" &&
    activeValidation.valid &&
    activeValidation.value !== null;

  const thermalBand = isTempAbsolute
    ? getThermalBand(
        toCelsiusReading(
          activeValidation.value as number,
          lastEdited === "source" ? fromUnit : toUnit
        )
      )
    : null;

  const resultTone = thermalBand ? thermalBand.tone : "primary";

  function handleTemperaturePreset(celsiusValue: string) {
    setTemperatureMode("absolute");
    setFromUnit("c");
    setToUnit("f");
    setLastEdited("source");
    setSourceStr(celsiusValue);
    recomputeOther(celsiusValue, "source", "c", "f", precision, "absolute");
  }

  return (
    <CalculatorWorkspace
      toolbar={
        pair.slug === "mb-to-gb" ? (
          <CalculatorToolbar
            modeLabel="Storage standard"
            left={
              <CalculatorModeSelector
                label="Storage standard"
                value={storageStandard}
                onChange={handleStorageStandardChange}
                options={[
                  { value: "decimal", label: "SI Decimal (MB / GB)" },
                  { value: "binary", label: "IEC Binary (MiB / GiB)" },
                ]}
              />
            }
          />
        ) : pair.slug === "celsius-to-fahrenheit" ? (
          <CalculatorToolbar
            modeLabel="Conversion mode"
            left={
              <CalculatorModeSelector
                label="Temperature conversion mode"
                value={temperatureMode}
                onChange={(nextMode) => {
                  setTemperatureMode(nextMode);
                  recomputeOther(sourceStr, "source", fromUnit, toUnit, precision, nextMode);
                }}
                options={[
                  { value: "absolute", label: "Absolute (°C / °F)" },
                  { value: "difference", label: "Difference (Δ°C / Δ°F)" },
                ]}
              />
            }
          />
        ) : undefined
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Converted value"
          primaryTone={resultTone}
          primaryValue={
            conversion && conversion.ok
              ? `${conversion.data.formatted} ${conversion.data.toSymbol}`
              : "—"
          }
        />
      }
      inputs={
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] px-3 py-2">
            <div className="flex items-center gap-2.5">
              <ToolIcon icon={pair.icon} color={pair.iconColor} compact />
              <div>
                <p className="text-[13px] font-semibold leading-tight text-[var(--color-text-primary)]">
                  {pair.title}
                </p>
                <p className="text-[12px] capitalize text-[var(--color-text-secondary)]">
                  {pair.domain} converter
                </p>
              </div>
            </div>

            {thermalBand ? (
              <span
                style={thermalBand.badgeStyle}
                className="inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[12px] font-semibold"
              >
                <thermalBand.Icon size={14} strokeWidth={2} aria-hidden="true" />
                <span>{thermalBand.label}</span>
              </span>
            ) : null}
          </div>

          {pair.slug === "celsius-to-fahrenheit" && temperatureMode === "absolute" ? (
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Temperature presets">
              {TEMPERATURE_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => handleTemperaturePreset(preset.value)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-[8px] border border-[var(--color-border)] bg-white px-3 py-1.5 text-[12px] font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
                >
                  <span className="tabular-nums font-semibold">{preset.label}</span>
                  <span className="text-[var(--color-text-secondary)]">· {preset.hint}</span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <NumericInput
              id="converter-input"
              label={`From (${fromUnitObj?.symbol ?? ""})`}
              value={sourceStr}
              onChange={(e) => handleSourceChange(e.target.value)}
              error={lastEdited === "source" ? activeValidation.error : null}
            />
            <NumericInput
              id="converter-output-input"
              label={`To (${toUnitObj?.symbol ?? ""})`}
              value={targetStr}
              onChange={(e) => handleTargetChange(e.target.value)}
              error={lastEdited === "target" ? activeValidation.error : null}
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <UnitSelect
              id="converter-from"
              label="From unit"
              value={fromUnit}
              onChange={(e) => {
                const nextFrom = e.target.value;
                setFromUnit(nextFrom);
                recomputeOther(sourceStr, "source", nextFrom, toUnit, precision, temperatureMode);
              }}
              options={options}
            />
            <UnitSelect
              id="converter-to"
              label="To unit"
              value={toUnit}
              onChange={(e) => {
                const nextTo = e.target.value;
                setToUnit(nextTo);
                recomputeOther(sourceStr, "source", fromUnit, nextTo, precision, temperatureMode);
              }}
              options={options}
            />
          </div>

          {pair.slug === "feet-to-meters" || pair.slug === "hours-to-minutes" ? (
            <div className="grid grid-cols-2 gap-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-2.5">
              <NumericInput
                id="converter-helper-a"
                label={
                  pair.slug === "feet-to-meters" ? "Feet (ft+in helper)" : "Hours (hr:min helper)"
                }
                allowDecimal={false}
                value={helperA}
                placeholder="0"
                onChange={(e) => handleCompoundHelperChange(e.target.value, helperB)}
              />
              <NumericInput
                id="converter-helper-b"
                label={pair.slug === "feet-to-meters" ? "Inches" : "Minutes"}
                value={helperB}
                placeholder="0"
                onChange={(e) => handleCompoundHelperChange(helperA, e.target.value)}
              />
            </div>
          ) : null}

          <div className="flex flex-wrap items-end justify-between gap-2.5">
            <SecondaryButton type="button" onClick={handleSwap}>
              <ArrowLeftRight size={16} strokeWidth={2} aria-hidden="true" />
              <span>Swap direction</span>
            </SecondaryButton>

            <div className="w-[130px]">
              <UnitSelect
                id="converter-precision"
                label="Precision"
                value={precisionStr}
                onChange={(e) => {
                  const nextP = e.target.value;
                  setPrecisionStr(nextP);
                  const parsedP = nextP === "auto" ? undefined : Number(nextP);
                  recomputeOther(sourceStr, "source", fromUnit, toUnit, parsedP, temperatureMode);
                }}
                options={[
                  { value: "auto", label: "Auto (exact)" },
                  { value: "2", label: "2 decimals" },
                  { value: "4", label: "4 decimals" },
                  { value: "6", label: "6 decimals" },
                  { value: "8", label: "8 decimals" },
                ]}
              />
            </div>
          </div>

          {conversion && !conversion.ok ? <ErrorMessage message={conversion.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Converted value"
          primaryTone={resultTone}
          primaryValue={
            conversion && conversion.ok ? conversion.data.formatted : displayTargetValue || "—"
          }
          primaryUnit={conversion && conversion.ok ? conversion.data.toSymbol : displayTargetSymbol}
          primarySubtext={
            thermalBand ? `${thermalBand.label} · ${pair.precisionNote}` : pair.precisionNote
          }
          steps={steps}
          criticalNotice={criticalNotice}
          onReset={handleReset}
        />
      }
    />
  );
}
