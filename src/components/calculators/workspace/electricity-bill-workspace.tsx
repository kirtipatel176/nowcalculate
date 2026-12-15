"use client";

import { useState } from "react";
import { Plus, RotateCcw, Trash2, Zap } from "lucide-react";
import {
  calculateElectricityBill,
  type ApplianceItem,
  type ElectricityMode,
} from "@/calculators/energy/electricity-bill";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorToolbar,
  CurrencySelector,
} from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { NumericInput } from "@/components/shared/numeric-input";
import {
  formatCurrencyAmount,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";
import { formatNumber } from "@/lib/formatting/number";

const DEFAULT_APPLIANCES: ApplianceItem[] = [
  { id: "app-1", name: "Air Conditioner", watts: 1500, quantity: 1, hoursPerDay: 6, days: 30 },
  { id: "app-2", name: "Refrigerator", watts: 150, quantity: 1, hoursPerDay: 24, days: 30 },
  { id: "app-3", name: "LED Lights", watts: 12, quantity: 8, hoursPerDay: 5, days: 30 },
];

export function ElectricityBillWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [mode, setMode] = useState<ElectricityMode>("appliances");
  const [appliances, setAppliances] = useState<ApplianceItem[]>(DEFAULT_APPLIANCES);
  const [prevReadingStr, setPrevReadingStr] = useState("12400");
  const [currReadingStr, setCurrReadingStr] = useState("12850");
  const [totalUnitsStr, setTotalUnitsStr] = useState("450");
  const [rateStr, setRateStr] = useState("0.15");
  const [fixedStr, setFixedStr] = useState("10");
  const [taxStr, setTaxStr] = useState("5");

  const spec = getCurrencySpec(currency);

  const result = calculateElectricityBill({
    mode,
    appliances,
    previousReading: Number(prevReadingStr) || 0,
    currentReading: Number(currReadingStr) || 0,
    totalUnits: Number(totalUnitsStr) || 0,
    billingDays: 30,
    ratePerKwh: Number(rateStr) || 0,
    fixedCharges: Number(fixedStr) || 0,
    taxPercent: Number(taxStr) || 0,
  });

  function addAppliance() {
    setAppliances((prev) => [
      ...prev,
      { id: `app-${Date.now()}`, name: "Appliance", watts: 100, quantity: 1, hoursPerDay: 4, days: 30 },
    ]);
  }

  function removeAppliance(id: string) {
    setAppliances((prev) => (prev.length > 1 ? prev.filter((a) => a.id !== id) : prev));
  }

  function updateAppliance(id: string, field: keyof ApplianceItem, value: string) {
    setAppliances((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, [field]: field === "name" ? value : Number(value) || 0 }
          : a
      )
    );
  }

  function handleReset() {
    setMode("appliances");
    setAppliances(DEFAULT_APPLIANCES);
    setPrevReadingStr("12400");
    setCurrReadingStr("12850");
    setTotalUnitsStr("450");
    setRateStr("0.15");
    setFixedStr("10");
    setTaxStr("5");
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Electricity calculation mode">
              {(
                [
                  { id: "appliances", label: "From appliances" },
                  { id: "meter", label: "From meter" },
                  { id: "units", label: "From total kWh" },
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
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[13px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
              <CurrencySelector id="elec-curr" value={currency} onChange={setCurrency} />
            </div>
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Estimated electricity bill"
          primaryValue={formatCurrencyAmount(result.estimatedBill, currency)}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="zap"
            iconColor="#B45309"
            title="Electricity Bill Calculator"
            subtitle="Estimate daily and monthly electricity consumption (kWh) and utility cost"
            badge={{ label: "Energy Usage", tone: "primary", Icon: Zap }}
          />

          {mode === "appliances" ? (
            <div className="space-y-3">
              {appliances.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <input
                      type="text"
                      aria-label={`Appliance ${idx + 1} name`}
                      value={item.name}
                      onChange={(e) => updateAppliance(item.id, "name", e.target.value)}
                      className="min-h-[36px] flex-1 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-page-bg)] px-2.5 text-[14px] font-medium text-[var(--color-heading)]"
                    />
                    {appliances.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeAppliance(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[6px] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <NumericInput
                      id={`watts-${item.id}`}
                      label="Power (W)"
                      value={String(item.watts)}
                      onChange={(e) => updateAppliance(item.id, "watts", e.target.value)}
                    />
                    <NumericInput
                      id={`qty-${item.id}`}
                      label="Quantity"
                      value={String(item.quantity)}
                      onChange={(e) => updateAppliance(item.id, "quantity", e.target.value)}
                    />
                    <NumericInput
                      id={`hrs-${item.id}`}
                      label="Hours/day"
                      value={String(item.hoursPerDay)}
                      onChange={(e) => updateAppliance(item.id, "hoursPerDay", e.target.value)}
                    />
                    <NumericInput
                      id={`days-${item.id}`}
                      label="Days"
                      value={String(item.days)}
                      onChange={(e) => updateAppliance(item.id, "days", e.target.value)}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={addAppliance}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-[14px] font-medium text-[var(--color-primary)] hover:bg-[var(--color-selected-bg)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add appliance
              </button>
            </div>
          ) : mode === "meter" ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <NumericInput
                id="elec-prev"
                label="Previous meter reading"
                unit="kWh"
                value={prevReadingStr}
                onChange={(e) => setPrevReadingStr(e.target.value)}
              />
              <NumericInput
                id="elec-curr-read"
                label="Current meter reading"
                unit="kWh"
                value={currReadingStr}
                onChange={(e) => setCurrReadingStr(e.target.value)}
              />
            </div>
          ) : (
            <NumericInput
              id="elec-units"
              label="Total units consumed"
              unit="kWh"
              value={totalUnitsStr}
              onChange={(e) => setTotalUnitsStr(e.target.value)}
            />
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <NumericInput
              id="elec-rate"
              label="Rate per kWh"
              unit={spec.symbol}
              value={rateStr}
              onChange={(e) => setRateStr(e.target.value)}
            />
            <NumericInput
              id="elec-fixed"
              label="Fixed charges"
              unit={spec.symbol}
              value={fixedStr}
              onChange={(e) => setFixedStr(e.target.value)}
            />
            <NumericInput
              id="elec-tax"
              label="Tax"
              unit="%"
              value={taxStr}
              onChange={(e) => setTaxStr(e.target.value)}
            />
          </div>
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Estimated electricity bill"
          primaryValue={formatCurrencyAmount(result.estimatedBill, currency)}
          secondaryResults={[
            { label: "Monthly energy consumption", value: `${formatNumber(result.totalKwh, 2)} kWh` },
            { label: "Daily energy consumption", value: `${formatNumber(result.dailyKwh, 2)} kWh/day` },
            { label: "Energy charges", value: formatCurrencyAmount(result.energyCharge, currency) },
            { label: "Fixed charges", value: formatCurrencyAmount(result.fixedCharges, currency) },
            { label: "Taxes", value: formatCurrencyAmount(result.taxAmount, currency) },
            ...result.applianceBreakdown.map((item) => ({
              label: `${item.name} (${formatNumber(item.kwh, 1)} kWh)`,
              value: formatCurrencyAmount(item.cost, currency),
            })),
          ]}
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
