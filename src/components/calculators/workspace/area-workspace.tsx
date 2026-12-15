"use client";

import { useState } from "react";
import { Shapes } from "lucide-react";
import {
  calculateGeometricArea,
  type AreaShape,
  type LengthUnit,
} from "@/calculators/mathematics/geometry";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatNumber } from "@/lib/formatting/number";

function AreaDiagram({ shape }: { shape: AreaShape }) {
  return (
    <div className="flex items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
      <svg width="150" height="92" viewBox="0 0 150 92" role="img" aria-label={`${shape} diagram`}>
        {shape === "square" || shape === "rectangle" ? (
          <g fill="#EFF6FF" stroke="#2563EB" strokeWidth="2">
            <rect
              x={shape === "square" ? 45 : 25}
              y="16"
              width={shape === "square" ? 60 : 100}
              height="60"
            />
            <text x="72" y="88" fill="#20212B" fontSize="11" stroke="none">
              {shape === "square" ? "a" : "l"}
            </text>
            <text
              x={shape === "square" ? 110 : 130}
              y="49"
              fill="#20212B"
              fontSize="11"
              stroke="none"
            >
              {shape === "square" ? "a" : "w"}
            </text>
          </g>
        ) : shape === "circle" || shape === "ellipse" ? (
          <g fill="#EFF6FF" stroke="#2563EB" strokeWidth="2">
            {shape === "circle" ? (
              <circle cx="75" cy="46" r="32" />
            ) : (
              <ellipse cx="75" cy="46" rx="48" ry="28" />
            )}
            <line x1="75" y1="46" x2={shape === "circle" ? 107 : 123} y2="46" />
            <text x="90" y="42" fill="#20212B" fontSize="11" stroke="none">
              {shape === "circle" ? "r" : "a"}
            </text>
          </g>
        ) : shape === "triangle" ? (
          <g fill="#EFF6FF" stroke="#2563EB" strokeWidth="2">
            <polygon points="75,14 30,76 120,76" />
            <line x1="75" y1="14" x2="75" y2="76" strokeDasharray="3 2" />
            <text x="79" y="50" fill="#20212B" fontSize="11" stroke="none">
              h
            </text>
            <text x="71" y="88" fill="#20212B" fontSize="11" stroke="none">
              b
            </text>
          </g>
        ) : shape === "trapezoid" ? (
          <g fill="#EFF6FF" stroke="#2563EB" strokeWidth="2">
            <polygon points="45,20 105,20 125,74 25,74" />
            <text x="72" y="15" fill="#20212B" fontSize="11" stroke="none">
              a
            </text>
            <text x="72" y="87" fill="#20212B" fontSize="11" stroke="none">
              b
            </text>
          </g>
        ) : (
          <g fill="#EFF6FF" stroke="#2563EB" strokeWidth="2">
            <polygon points="45,20 125,20 105,74 25,74" />
            <text x="64" y="87" fill="#20212B" fontSize="11" stroke="none">
              b
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export function AreaWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [shape, setShape] = useState<AreaShape>("rectangle");
  const [unit, setUnit] = useState<LengthUnit>("m");
  const [aStr, setAStr] = useState("10");
  const [bStr, setBStr] = useState("6");
  const [hStr, setHStr] = useState("5");
  const [rStr, setRStr] = useState("4");

  const outcome = calculateGeometricArea({
    shape,
    unit,
    a: Number(aStr),
    b: Number(bStr),
    h: Number(hStr),
    r: Number(rStr),
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="area-shape"
              label="2D Shape"
              value={shape}
              onChange={(e) => setShape(e.target.value as AreaShape)}
              options={[
                { value: "square", label: "Square (a²)" },
                { value: "rectangle", label: "Rectangle (l × w)" },
                { value: "triangle", label: "Triangle (½ b × h)" },
                { value: "circle", label: "Circle (πr²)" },
                { value: "trapezoid", label: "Trapezoid (½(a+b)h)" },
                { value: "parallelogram", label: "Parallelogram (b × h)" },
                { value: "ellipse", label: "Ellipse (π × a × b)" },
              ]}
            />
          }
          right={
            <UnitSelect
              id="area-unit"
              label="Unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as LengthUnit)}
              options={[
                { value: "m", label: "Meters (m)" },
                { value: "cm", label: "Centimeters (cm)" },
                { value: "ft", label: "Feet (ft)" },
                { value: "in", label: "Inches (in)" },
                { value: "yd", label: "Yards (yd)" },
                { value: "km", label: "Kilometers (km)" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Geometric Area"
          primaryValue={data ? `${formatNumber(data.areaInUnit, 4)} ${unit}²` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="shapes"
            iconColor="#2563EB"
            title="Area Calculator"
            subtitle="Compute geometric surface areas for 7 standard 2D shapes and convert units"
            badge={{ label: "2D Geometry", tone: "primary", Icon: Shapes }}
          />
          <AreaDiagram shape={shape} />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {shape === "square" ||
            shape === "rectangle" ||
            shape === "trapezoid" ||
            shape === "ellipse" ? (
              <NumericInput
                id="area-a"
                label={
                  shape === "square"
                    ? "Side (a)"
                    : shape === "rectangle"
                      ? "Length (l)"
                      : shape === "ellipse"
                        ? "Semi-major axis (a)"
                        : "Top base (a)"
                }
                unit={unit}
                value={aStr}
                onChange={(e) => setAStr(e.target.value)}
              />
            ) : null}

            {shape === "rectangle" ||
            shape === "triangle" ||
            shape === "trapezoid" ||
            shape === "parallelogram" ||
            shape === "ellipse" ? (
              <NumericInput
                id="area-b"
                label={
                  shape === "rectangle"
                    ? "Width (w)"
                    : shape === "ellipse"
                      ? "Semi-minor axis (b)"
                      : "Base (b)"
                }
                unit={unit}
                value={bStr}
                onChange={(e) => setBStr(e.target.value)}
              />
            ) : null}

            {shape === "triangle" || shape === "trapezoid" || shape === "parallelogram" ? (
              <NumericInput
                id="area-h"
                label="Vertical height (h)"
                unit={unit}
                value={hStr}
                onChange={(e) => setHStr(e.target.value)}
              />
            ) : null}

            {shape === "circle" ? (
              <NumericInput
                id="area-r"
                label="Radius (r)"
                unit={unit}
                value={rStr}
                onChange={(e) => setRStr(e.target.value)}
              />
            ) : null}
          </div>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={`Area (${unit}²)`}
          primaryTone="primary"
          primaryValue={data ? formatNumber(data.areaInUnit, 4) : "—"}
          primaryUnit={`${unit}²`}
          secondaryResults={
            data
              ? [
                  { label: "Square meters (m²)", value: `${formatNumber(data.sqMeters, 4)} m²` },
                  { label: "Square feet (ft²)", value: `${formatNumber(data.sqFeet, 4)} ft²` },
                  { label: "Square inches (in²)", value: `${formatNumber(data.sqInches, 2)} in²` },
                  { label: "Acres", value: formatNumber(data.acres, 6) },
                ]
              : []
          }
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
