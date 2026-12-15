"use client";

import { useState } from "react";
import { Box } from "lucide-react";
import {
  calculateVolume,
  type LengthUnit,
  type VolumeShape,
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

function VolumeShapeDiagram({ shape }: { shape: VolumeShape }) {
  return (
    <div className="flex items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
      <svg
        width="160"
        height="100"
        viewBox="0 0 160 100"
        role="img"
        aria-label={`${shape} diagram`}
      >
        {shape === "cube" || shape === "rectangular-prism" ? (
          <g fill="none" stroke="#0E7490" strokeWidth="2">
            <rect x="35" y="30" width="60" height="50" fill="#ECFEFF" />
            <polygon points="35,30 55,15 115,15 95,30" fill="#CFFAFE" />
            <polygon points="95,30 115,15 115,65 95,80" fill="#A5F3FC" />
            <text x="62" y="94" fill="#20212B" fontSize="11" stroke="none">
              {shape === "cube" ? "a" : "l"}
            </text>
            <text x="119" y="50" fill="#20212B" fontSize="11" stroke="none">
              {shape === "cube" ? "a" : "h"}
            </text>
          </g>
        ) : shape === "cylinder" ? (
          <g fill="none" stroke="#0E7490" strokeWidth="2">
            <ellipse cx="80" cy="24" rx="34" ry="10" fill="#CFFAFE" />
            <path d="M46 24 V74 A34 10 0 0 0 114 74 V24" fill="#ECFEFF" />
            <line x1="80" y1="24" x2="114" y2="24" strokeDasharray="3 2" />
            <text x="94" y="20" fill="#20212B" fontSize="11" stroke="none">
              r
            </text>
            <text x="120" y="52" fill="#20212B" fontSize="11" stroke="none">
              h
            </text>
          </g>
        ) : shape === "sphere" || shape === "hemisphere" ? (
          <g fill="none" stroke="#0E7490" strokeWidth="2">
            {shape === "sphere" ? (
              <circle cx="80" cy="50" r="34" fill="#ECFEFF" />
            ) : (
              <path d="M46 65 A34 34 0 0 1 114 65 Z" fill="#ECFEFF" />
            )}
            <ellipse
              cx="80"
              cy={shape === "sphere" ? 50 : 65}
              rx="34"
              ry="9"
              strokeDasharray="3 3"
            />
            <line
              x1="80"
              y1={shape === "sphere" ? 50 : 65}
              x2="114"
              y2={shape === "sphere" ? 50 : 65}
            />
            <text
              x="94"
              y={shape === "sphere" ? 45 : 60}
              fill="#20212B"
              fontSize="11"
              stroke="none"
            >
              r
            </text>
          </g>
        ) : (
          <g fill="none" stroke="#0E7490" strokeWidth="2">
            <polygon points="80,14 44,80 116,80" fill="#ECFEFF" />
            <line x1="80" y1="14" x2="80" y2="80" strokeDasharray="3 2" />
            <text x="84" y="52" fill="#20212B" fontSize="11" stroke="none">
              h
            </text>
            <text x="76" y="94" fill="#20212B" fontSize="11" stroke="none">
              {shape === "cone" ? "r" : "base"}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export function VolumeWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [shape, setShape] = useState<VolumeShape>("cylinder");
  const [unit, setUnit] = useState<LengthUnit>("cm");
  const [aStr, setAStr] = useState("10");
  const [bStr, setBStr] = useState("8");
  const [hStr, setHStr] = useState("20");
  const [rStr, setRStr] = useState("5");

  const res = calculateVolume({
    shape,
    unit,
    a: Number(aStr),
    b: Number(bStr),
    h: Number(hStr),
    r: Number(rStr),
  });

  const needsA =
    shape === "cube" ||
    shape === "rectangular-prism" ||
    shape === "pyramid" ||
    shape === "triangular-prism";
  const needsB =
    shape === "rectangular-prism" || shape === "pyramid" || shape === "triangular-prism";
  const needsR =
    shape === "cylinder" || shape === "sphere" || shape === "cone" || shape === "hemisphere";
  const needsH = shape !== "cube" && shape !== "sphere" && shape !== "hemisphere";

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="vol-shape"
              label="3D Shape"
              value={shape}
              onChange={(e) => setShape(e.target.value as VolumeShape)}
              options={[
                { value: "cube", label: "Cube (a³)" },
                { value: "rectangular-prism", label: "Rectangular Prism (l·w·h)" },
                { value: "cylinder", label: "Cylinder (πr²h)" },
                { value: "sphere", label: "Sphere (4/3·πr³)" },
                { value: "cone", label: "Cone (1/3·πr²h)" },
                { value: "hemisphere", label: "Hemisphere (2/3·πr³)" },
                { value: "pyramid", label: "Pyramid (l·w·h/3)" },
                { value: "triangular-prism", label: "Triangular Prism" },
              ]}
            />
          }
          right={
            <UnitSelect
              id="vol-unit"
              label="Unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as LengthUnit)}
              options={[
                { value: "cm", label: "cm" },
                { value: "m", label: "m" },
                { value: "mm", label: "mm" },
                { value: "in", label: "in" },
                { value: "ft", label: "ft" },
                { value: "yd", label: "yd" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Volume"
          primaryValue={res.ok ? `${formatNumber(res.data.volumeInUnit, 4)} ${unit}³` : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="box"
            iconColor="#0E7490"
            title="Volume Calculator"
            subtitle="Calculate 3D volumes in cubic meters, feet, liters, and gallons"
            badge={{ label: "3D Geometry", tone: "primary", Icon: Box }}
          />
          <VolumeShapeDiagram shape={shape} />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {needsA ? (
              <NumericInput
                id="vol-a"
                label={
                  shape === "cube"
                    ? "Edge (a)"
                    : shape === "triangular-prism"
                      ? "Triangle base (b)"
                      : "Length (l)"
                }
                unit={unit}
                value={aStr}
                onChange={(e) => setAStr(e.target.value)}
              />
            ) : null}
            {needsB ? (
              <NumericInput
                id="vol-b"
                label={shape === "triangular-prism" ? "Triangle height (h)" : "Width (w)"}
                unit={unit}
                value={bStr}
                onChange={(e) => setBStr(e.target.value)}
              />
            ) : null}
            {needsR ? (
              <NumericInput
                id="vol-r"
                label="Radius (r)"
                unit={unit}
                value={rStr}
                onChange={(e) => setRStr(e.target.value)}
              />
            ) : null}
            {needsH ? (
              <NumericInput
                id="vol-h"
                label={shape === "triangular-prism" ? "Prism length (L)" : "Height (h)"}
                unit={unit}
                value={hStr}
                onChange={(e) => setHStr(e.target.value)}
              />
            ) : null}
          </div>

          {!res.ok ? <ErrorMessage message={res.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={`Volume (${unit}³)`}
          primaryTone="primary"
          primaryValue={res.ok ? formatNumber(res.data.volumeInUnit, 4) : "—"}
          primaryUnit={`${unit}³`}
          secondaryResults={
            res.ok
              ? [
                  { label: "Liters (L)", value: formatNumber(res.data.liters, 4) },
                  { label: "Cubic feet (ft³)", value: formatNumber(res.data.cubicFeet, 4) },
                  { label: "Cubic meters (m³)", value: formatNumber(res.data.cubicMeters, 6) },
                  { label: "US Gallons", value: formatNumber(res.data.usGallons, 4) },
                ]
              : []
          }
          criticalNotice={criticalNotice}
          onReset={() => {
            setShape("cylinder");
            setUnit("cm");
            setAStr("10");
            setBStr("8");
            setHStr("20");
            setRStr("5");
          }}
        />
      }
    />
  );
}
