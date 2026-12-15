"use client";

import { useState } from "react";
import { Fuel } from "lucide-react";
import {
  calculateFuelCost,
  type DistanceUnit,
  type EfficiencyUnit,
  type FuelPriceUnit,
} from "@/calculators/automotive/fuel-cost";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatNumber } from "@/lib/formatting/number";

export function FuelCostWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [distanceStr, setDistanceStr] = useState("450");
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>("km");
  const [effStr, setEffStr] = useState("15");
  const [effUnit, setEffUnit] = useState<EfficiencyUnit>("km-per-l");
  const [priceStr, setPriceStr] = useState("1.45");
  const [priceUnit, setPriceUnit] = useState<FuelPriceUnit>("per-liter");
  const [roundTrip, setRoundTrip] = useState(false);
  const [tripsStr, setTripsStr] = useState("1");

  const outcome = calculateFuelCost({
    distance: Number(distanceStr),
    distanceUnit,
    efficiency: Number(effStr),
    efficiencyUnit: effUnit,
    fuelPrice: Number(priceStr),
    fuelPriceUnit: priceUnit,
    roundTrip,
    tripsCount: Math.round(Number(tripsStr)),
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Estimated Fuel Cost"
          primaryTone="negative"
          primaryValue={data ? `$${formatNumber(data.totalFuelCost, 2)}` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="fuel"
            iconColor="#DC2626"
            title="Fuel Cost Calculator"
            subtitle="Calculate trip fuel consumption and total expense across km/L, L/100km, and MPG"
            badge={{ label: "Trip Fuel", tone: "negative", Icon: Fuel }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <NumericInput
              id="fuel-dist"
              label="Trip distance"
              value={distanceStr}
              onChange={(e) => setDistanceStr(e.target.value)}
            />
            <UnitSelect
              id="fuel-dunit"
              label="Distance unit"
              value={distanceUnit}
              onChange={(e) => setDistanceUnit(e.target.value as DistanceUnit)}
              options={[
                { value: "km", label: "Kilometers (km)" },
                { value: "miles", label: "Miles (mi)" },
              ]}
            />
            <NumericInput
              id="fuel-eff"
              label="Fuel efficiency"
              value={effStr}
              onChange={(e) => setEffStr(e.target.value)}
            />
            <UnitSelect
              id="fuel-eunit"
              label="Efficiency unit"
              value={effUnit}
              onChange={(e) => setEffUnit(e.target.value as EfficiencyUnit)}
              options={[
                { value: "km-per-l", label: "km / Liter" },
                { value: "l-per-100km", label: "Liters / 100 km" },
                { value: "mpg-us", label: "MPG (US Gallon)" },
                { value: "mpg-imp", label: "MPG (Imperial Gallon)" },
              ]}
            />
            <NumericInput
              id="fuel-price"
              label="Fuel price"
              unit="$"
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value)}
            />
            <UnitSelect
              id="fuel-punit"
              label="Price unit"
              value={priceUnit}
              onChange={(e) => setPriceUnit(e.target.value as FuelPriceUnit)}
              options={[
                { value: "per-liter", label: "Per Liter" },
                { value: "per-us-gallon", label: "Per US Gallon" },
                { value: "per-imp-gallon", label: "Per Imperial Gallon" },
              ]}
            />
            <NumericInput
              id="fuel-trips"
              label="Number of trips"
              allowDecimal={false}
              value={tripsStr}
              onChange={(e) => setTripsStr(e.target.value)}
            />
            <div className="flex items-end pb-2">
              <label className="inline-flex min-h-[44px] items-center gap-2 text-[13px] font-medium text-[var(--color-text-primary)]">
                <input
                  type="checkbox"
                  checked={roundTrip}
                  onChange={(e) => setRoundTrip(e.target.checked)}
                />
                <span>Round trip (×2 distance)</span>
              </label>
            </div>
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Estimated Total Fuel Cost"
          primaryTone="negative"
          primaryValue={data ? `$${formatNumber(data.totalFuelCost, 2)}` : "—"}
          secondaryResults={
            data
              ? [
                  {
                    label: "Total distance",
                    value: `${formatNumber(data.totalDistanceKm, 1)} km (${formatNumber(data.totalDistanceMiles, 1)} mi)`,
                  },
                  {
                    label: "Fuel required (Liters)",
                    value: `${formatNumber(data.fuelRequiredLiters, 2)} L`,
                    tone: "primary",
                  },
                  {
                    label: "Fuel required (US Gal)",
                    value: `${formatNumber(data.fuelRequiredUsGallons, 2)} gal`,
                  },
                  { label: "Cost per 100 km", value: `$${formatNumber(data.costPerKm * 100, 2)}` },
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
