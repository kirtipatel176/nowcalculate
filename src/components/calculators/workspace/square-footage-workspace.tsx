"use client";

import { useState } from "react";
import { Plus, Ruler, Trash2 } from "lucide-react";
import { calculateSquareFootage, type RoomShape } from "@/calculators/construction/square-footage";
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

interface RoomDraft {
  id: string;
  name: string;
  shape: RoomShape;
  length: string;
  width: string;
  radius: string;
  excluded: string;
}

export function SquareFootageWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [unit, setUnit] = useState<LengthUnit>("ft");
  const [rooms, setRooms] = useState<RoomDraft[]>([
    {
      id: "r1",
      name: "Living Room",
      shape: "rectangle",
      length: "15",
      width: "12",
      radius: "5",
      excluded: "0",
    },
  ]);
  const [wasteStr, setWasteStr] = useState("10");
  const [costStr, setCostStr] = useState("4.5");
  const [costUnit, setCostUnit] = useState<"sqft" | "sqm">("sqft");

  const outcome = calculateSquareFootage({
    unit,
    rooms: rooms.map((r) => ({
      name: r.name,
      shape: r.shape,
      length: Number(r.length),
      width: Number(r.width),
      radius: Number(r.radius),
      excludedArea: Number(r.excluded || "0"),
    })),
    wastePercent: Number(wasteStr),
    costPerSqUnit: Number(costStr),
    costUnit,
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="sqft-unit"
              label="Measurement unit"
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
          primaryLabel="Total Area"
          primaryValue={data ? `${formatNumber(data.sqFeet, 2)} sq ft` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="ruler"
            iconColor="#B45309"
            title="Square Footage Calculator"
            subtitle="Measure multi-room rectangular, triangular, or circular floor area with waste"
            badge={{ label: "Construction Area", tone: "warning", Icon: Ruler }}
          />

          <div className="space-y-3">
            {rooms.map((room, idx) => (
              <div
                key={room.id}
                className="space-y-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                    Area {idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Shape for area ${idx + 1}`}
                      value={room.shape}
                      onChange={(e) =>
                        setRooms((p) =>
                          p.map((r) =>
                            r.id === room.id ? { ...r, shape: e.target.value as RoomShape } : r
                          )
                        )
                      }
                      className="h-[36px] rounded-[6px] border border-[var(--color-border)] bg-white px-2 text-[13px]"
                    >
                      <option value="rectangle">Rectangle</option>
                      <option value="triangle">Triangle</option>
                      <option value="circle">Circle</option>
                    </select>
                    <button
                      type="button"
                      aria-label="Remove area"
                      disabled={rooms.length <= 1}
                      onClick={() => setRooms((p) => p.filter((r) => r.id !== room.id))}
                      className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-error)] disabled:opacity-40"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {room.shape === "circle" ? (
                    <NumericInput
                      id={`sf-rad-${room.id}`}
                      label="Radius"
                      unit={unit}
                      value={room.radius}
                      onChange={(e) =>
                        setRooms((p) =>
                          p.map((r) => (r.id === room.id ? { ...r, radius: e.target.value } : r))
                        )
                      }
                    />
                  ) : (
                    <>
                      <NumericInput
                        id={`sf-len-${room.id}`}
                        label={room.shape === "triangle" ? "Base" : "Length"}
                        unit={unit}
                        value={room.length}
                        onChange={(e) =>
                          setRooms((p) =>
                            p.map((r) => (r.id === room.id ? { ...r, length: e.target.value } : r))
                          )
                        }
                      />
                      <NumericInput
                        id={`sf-wid-${room.id}`}
                        label={room.shape === "triangle" ? "Height" : "Width"}
                        unit={unit}
                        value={room.width}
                        onChange={(e) =>
                          setRooms((p) =>
                            p.map((r) => (r.id === room.id ? { ...r, width: e.target.value } : r))
                          )
                        }
                      />
                    </>
                  )}
                  <NumericInput
                    id={`sf-exc-${room.id}`}
                    label="Excluded area"
                    unit={`${unit}²`}
                    value={room.excluded}
                    onChange={(e) =>
                      setRooms((p) =>
                        p.map((r) => (r.id === room.id ? { ...r, excluded: e.target.value } : r))
                      )
                    }
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setRooms((p) => [
                  ...p,
                  {
                    id: String(Date.now()),
                    name: `Area ${p.length + 1}`,
                    shape: "rectangle",
                    length: "10",
                    width: "10",
                    radius: "5",
                    excluded: "0",
                  },
                ])
              }
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[13px] font-medium text-[var(--color-primary)]"
            >
              <Plus size={16} />
              <span>Add room or area</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <NumericInput
              id="sf-waste"
              label="Waste allowance"
              unit="%"
              value={wasteStr}
              onChange={(e) => setWasteStr(e.target.value)}
            />
            <NumericInput
              id="sf-cost"
              label="Price per sq unit"
              unit="$"
              value={costStr}
              onChange={(e) => setCostStr(e.target.value)}
            />
            <UnitSelect
              id="sf-cost-unit"
              label="Pricing basis"
              value={costUnit}
              onChange={(e) => setCostUnit(e.target.value as "sqft" | "sqm")}
              options={[
                { value: "sqft", label: "Per sq ft" },
                { value: "sqm", label: "Per sq m" },
              ]}
            />
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Net Floor Area"
          primaryTone="primary"
          primaryValue={data ? formatNumber(data.sqFeet, 2) : "—"}
          primaryUnit="sq ft"
          secondaryResults={
            data
              ? [
                  { label: "Square meters (m²)", value: `${formatNumber(data.sqMeters, 2)} m²` },
                  { label: "Square yards (yd²)", value: `${formatNumber(data.sqYards, 2)} yd²` },
                  {
                    label: "Material needed (+waste)",
                    value: `${formatNumber(data.sqFeetWithWaste, 2)} sq ft`,
                    tone: "primary",
                  },
                  {
                    label: "Estimated material cost",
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
