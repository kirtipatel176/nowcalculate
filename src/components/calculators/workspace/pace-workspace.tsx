"use client";

import { useState } from "react";
import { Footprints, RotateCcw } from "lucide-react";
import {
  calculatePace,
  type DistanceUnit,
  type PaceMode,
} from "@/calculators/fitness/pace";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { NumericInput } from "@/components/shared/numeric-input";
import { formatNumber } from "@/lib/formatting/number";

const PRESETS: { label: string; distance: string; unit: DistanceUnit }[] = [
  { label: "1 km", distance: "1", unit: "km" },
  { label: "5 km", distance: "5", unit: "km" },
  { label: "10 km", distance: "10", unit: "km" },
  { label: "Half marathon", distance: "21.0975", unit: "km" },
  { label: "Marathon", distance: "42.195", unit: "km" },
];

export function PaceWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<PaceMode>("find-pace");
  const [distanceStr, setDistanceStr] = useState("10");
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>("km");
  const [hoursStr, setHoursStr] = useState("0");
  const [minutesStr, setMinutesStr] = useState("55");
  const [secondsStr, setSecondsStr] = useState("0");
  const [paceMinStr, setPaceMinStr] = useState("5");
  const [paceSecStr, setPaceSecStr] = useState("30");
  const [paceUnit, setPaceUnit] = useState<DistanceUnit>("km");

  const result = calculatePace({
    mode,
    distance: Number(distanceStr) || 0,
    distanceUnit,
    hours: Number(hoursStr) || 0,
    minutes: Number(minutesStr) || 0,
    seconds: Number(secondsStr) || 0,
    paceMinutes: Number(paceMinStr) || 0,
    paceSeconds: Number(paceSecStr) || 0,
    paceUnit,
  });

  const primaryLabel =
    mode === "find-time"
      ? "Estimated finish time"
      : mode === "find-distance"
        ? "Estimated distance"
        : "Pace per kilometer";

  const primaryValue =
    mode === "find-time"
      ? result.formattedTime
      : mode === "find-distance"
        ? `${formatNumber(result.distanceKm, 2)} km`
        : `${result.formattedPacePerKm} min/km`;

  function handleReset() {
    setMode("find-pace");
    setDistanceStr("10");
    setDistanceUnit("km");
    setHoursStr("0");
    setMinutesStr("55");
    setSecondsStr("0");
    setPaceMinStr("5");
    setPaceSecStr("30");
    setPaceUnit("km");
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Pace calculation mode">
              {(
                [
                  { id: "find-pace", label: "Find pace" },
                  { id: "find-distance", label: "Find distance" },
                  { id: "find-time", label: "Find time" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => setMode(tab.id)}
                  className={`min-h-[36px] rounded-[8px] px-3 text-[13px] font-medium transition-colors ${
                    mode === tab.id
                      ? "bg-[var(--color-primary)] text-white"
                      : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          }
          right={
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[13px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          }
        />
      }
      mobileSummary={<MobileLiveSummary primaryLabel={primaryLabel} primaryValue={primaryValue} />}
      inputs={
        <>
          <WorkspaceHeader
            icon="footprints"
            iconColor="#EA580C"
            title="Pace Calculator"
            subtitle="Calculate running pace per km or mile, average speed, and finish time"
            badge={{ label: "Running Pace", tone: "primary", Icon: Footprints }}
          />

          {mode !== "find-distance" ? (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setDistanceStr(preset.distance);
                      setDistanceUnit(preset.unit);
                    }}
                    className="min-h-[36px] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[12.5px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <NumericInput
                    id="pace-distance"
                    label="Distance"
                    unit={distanceUnit}
                    value={distanceStr}
                    onChange={(e) => setDistanceStr(e.target.value)}
                  />
                </div>
                <div>
                  <label
                    htmlFor="pace-distance-unit"
                    className="mb-1 block text-[13px] font-medium text-[var(--color-heading)]"
                  >
                    Unit
                  </label>
                  <select
                    id="pace-distance-unit"
                    value={distanceUnit}
                    onChange={(e) => setDistanceUnit(e.target.value as DistanceUnit)}
                    className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
                  >
                    <option value="km">Kilometers (km)</option>
                    <option value="mi">Miles (mi)</option>
                  </select>
                </div>
              </div>
            </div>
          ) : null}

          {mode !== "find-time" ? (
            <div className="grid grid-cols-3 gap-2.5">
              <NumericInput
                id="pace-hours"
                label="Hours"
                value={hoursStr}
                onChange={(e) => setHoursStr(e.target.value)}
              />
              <NumericInput
                id="pace-minutes"
                label="Minutes"
                value={minutesStr}
                onChange={(e) => setMinutesStr(e.target.value)}
              />
              <NumericInput
                id="pace-seconds"
                label="Seconds"
                value={secondsStr}
                onChange={(e) => setSecondsStr(e.target.value)}
              />
            </div>
          ) : null}

          {mode !== "find-pace" ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <NumericInput
                id="pace-min-input"
                label="Pace minutes"
                value={paceMinStr}
                onChange={(e) => setPaceMinStr(e.target.value)}
              />
              <NumericInput
                id="pace-sec-input"
                label="Pace seconds"
                value={paceSecStr}
                onChange={(e) => setPaceSecStr(e.target.value)}
              />
              <div>
                <label
                  htmlFor="pace-unit-select"
                  className="mb-1 block text-[13px] font-medium text-[var(--color-heading)]"
                >
                  Pace unit
                </label>
                <select
                  id="pace-unit-select"
                  value={paceUnit}
                  onChange={(e) => setPaceUnit(e.target.value as DistanceUnit)}
                  className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[15px] text-[var(--color-heading)]"
                >
                  <option value="km">min / km</option>
                  <option value="mi">min / mi</option>
                </select>
              </div>
            </div>
          ) : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryValue={primaryValue}
          secondaryResults={[
            { label: "Pace per kilometer", value: `${result.formattedPacePerKm} min/km` },
            { label: "Pace per mile", value: `${result.formattedPacePerMile} min/mi` },
            { label: "Average speed (km/h)", value: `${formatNumber(result.speedKmh, 2)} km/h` },
            { label: "Average speed (mph)", value: `${formatNumber(result.speedMph, 2)} mph` },
            { label: "Estimated finish time", value: result.formattedTime },
            { label: "Distance (km / mi)", value: `${formatNumber(result.distanceKm, 2)} km / ${formatNumber(result.distanceMiles, 2)} mi` },
          ]}
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
