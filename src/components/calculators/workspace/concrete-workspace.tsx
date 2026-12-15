"use client";

import { useState } from "react";
import { Blocks } from "lucide-react";
import { calculateConcrete, type ConcreteStructureType } from "@/calculators/construction/concrete";
import type { LengthUnit } from "@/calculators/mathematics/geometry";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatNumber } from "@/lib/formatting/number";

export function ConcreteWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [structure, setStructure] = useState<ConcreteStructureType>("slab");
  const [unit, setUnit] = useState<LengthUnit>("ft");
  const [lengthStr, setLengthStr] = useState("10");
  const [widthStr, setWidthStr] = useState("10");
  const [depthStr, setDepthStr] = useState("0.3333");
  const [diamStr, setDiamStr] = useState("1");
  const [qtyStr, setQtyStr] = useState("1");
  const [wasteStr, setWasteStr] = useState("10");
  const [costYdStr, setCostYdStr] = useState("145");
  const [bagYieldStr, setBagYieldStr] = useState("0.60");

  const outcome = calculateConcrete({
    structureType: structure,
    unit,
    length: Number(lengthStr),
    width: Number(widthStr),
    depthOrHeight: Number(depthStr),
    diameter: Number(diamStr),
    quantity: Math.round(Number(qtyStr)),
    wastePercent: Number(wasteStr),
    costPerCubicYard: Number(costYdStr || "0"),
    bagYieldCubicFeet: Number(bagYieldStr || "0"),
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="conc-type"
              label="Structure type"
              value={structure}
              onChange={(e) => setStructure(e.target.value as ConcreteStructureType)}
              options={[
                { value: "slab", label: "Rectangular Slab / Wall" },
                { value: "footing", label: "Footing" },
                { value: "column", label: "Round Column / Sonotube" },
              ]}
            />
          }
          right={
            <UnitSelect
              id="conc-unit"
              label="Dimension unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as LengthUnit)}
              options={[
                { value: "ft", label: "Feet (ft)" },
                { value: "m", label: "Meters (m)" },
                { value: "in", label: "Inches (in)" },
                { value: "cm", label: "Centimeters (cm)" },
                { value: "yd", label: "Yards (yd)" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Total Concrete (+Waste)"
          primaryValue={data ? `${formatNumber(data.withWasteCubicYards, 2)} yd³` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="blocks"
            iconColor="#475569"
            title="Concrete Calculator"
            subtitle="Estimate cubic yards, cubic meters, and manufacturer bag counts for pours"
            badge={{ label: "Material Estimate", tone: "indigo", Icon: Blocks }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {structure === "column" ? (
              <NumericInput
                id="conc-diam"
                label="Diameter"
                unit={unit}
                value={diamStr}
                onChange={(e) => setDiamStr(e.target.value)}
              />
            ) : (
              <>
                <NumericInput
                  id="conc-len"
                  label="Length"
                  unit={unit}
                  value={lengthStr}
                  onChange={(e) => setLengthStr(e.target.value)}
                />
                <NumericInput
                  id="conc-wid"
                  label="Width"
                  unit={unit}
                  value={widthStr}
                  onChange={(e) => setWidthStr(e.target.value)}
                />
              </>
            )}
            <NumericInput
              id="conc-depth"
              label={structure === "column" ? "Height" : "Thickness / Depth"}
              unit={unit}
              value={depthStr}
              onChange={(e) => setDepthStr(e.target.value)}
            />
            <NumericInput
              id="conc-qty"
              label="Quantity"
              allowDecimal={false}
              value={qtyStr}
              onChange={(e) => setQtyStr(e.target.value)}
            />
            <NumericInput
              id="conc-waste"
              label="Waste allowance"
              unit="%"
              value={wasteStr}
              onChange={(e) => setWasteStr(e.target.value)}
            />
            <NumericInput
              id="conc-cost"
              label="Cost per cubic yard"
              unit="$"
              value={costYdStr}
              onChange={(e) => setCostYdStr(e.target.value)}
            />
            <NumericInput
              id="conc-yield"
              label="Manufacturer bag yield (ft³/bag)"
              unit="ft³"
              value={bagYieldStr}
              onChange={(e) => setBagYieldStr(e.target.value)}
            />
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Volume Including Waste"
          primaryTone="primary"
          primaryValue={data ? formatNumber(data.withWasteCubicYards, 2) : "—"}
          primaryUnit="yd³"
          primarySubtext={
            data ? `Net volume before waste: ${formatNumber(data.netCubicYards, 2)} yd³` : undefined
          }
          secondaryResults={
            data
              ? [
                  {
                    label: "Cubic meters (with waste)",
                    value: `${formatNumber(data.withWasteCubicMeters, 3)} m³`,
                  },
                  {
                    label: "Cubic feet (with waste)",
                    value: `${formatNumber(data.withWasteCubicFeet, 2)} ft³`,
                  },
                  ...(data.estimatedBags !== null
                    ? [
                        {
                          label: "Estimated bags (at entered yield)",
                          value: `${data.estimatedBags} bags`,
                          tone: "primary" as const,
                        },
                      ]
                    : []),
                  {
                    label: "Estimated ready-mix cost",
                    value: `$${formatNumber(data.estimatedCost, 2)}`,
                    tone: "positive",
                  },
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
