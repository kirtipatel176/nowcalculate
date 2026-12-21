"use client";

import { useState } from "react";
import { ReceiptText } from "lucide-react";
import { calculateGst, type GstMode, type GstSupplyType } from "@/calculators/tax/gst";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { CalculatorToolbar } from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import { formatCurrencyAmount } from "@/lib/calculation/currency";

const GST_PRESETS = ["0", "5", "18", "40"] as const;

export function GstWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<GstMode>("add");
  const [amountStr, setAmountStr] = useState("10000");
  const [rateStr, setRateStr] = useState("18");
  const [supplyType, setSupplyType] = useState<GstSupplyType>("intra-state");

  const outcome = calculateGst({
    mode,
    amount: amountStr.trim() ? Number(amountStr) : NaN,
    ratePercent: rateStr.trim() ? Number(rateStr) : NaN,
    supplyType,
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <UnitSelect
              id="gst-mode"
              label="Calculation mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as GstMode)}
              options={[
                { value: "add", label: "Add GST (Tax-Exclusive → Inclusive)" },
                { value: "remove", label: "Remove GST (Tax-Inclusive → Base)" },
                { value: "find-tax", label: "Find GST Tax Amount Only" },
              ]}
            />
          }
          right={
            <UnitSelect
              id="gst-supply"
              label="Supply type (India)"
              value={supplyType}
              onChange={(e) => setSupplyType(e.target.value as GstSupplyType)}
              options={[
                { value: "intra-state", label: "Intra-State (CGST + SGST)" },
                { value: "inter-state", label: "Inter-State (IGST)" },
              ]}
            />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel={
            mode === "find-tax" ? "GST Amount" : mode === "remove" ? "Pre-GST Base" : "Total Price"
          }
          primaryValue={
            data
              ? formatCurrencyAmount(
                  mode === "find-tax"
                    ? data.gstAmount
                    : mode === "remove"
                      ? data.baseAmount
                      : data.totalAmount,
                  "INR"
                )
              : "—"
          }
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="receipt-text"
            iconColor="#DC2626"
            title="GST Calculator"
            subtitle="Add or remove GST with India CGST/SGST and IGST breakdown"
            badge={{ label: `${rateStr}% GST`, tone: "negative", Icon: ReceiptText }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <NumericInput
              id="gst-amt"
              label={mode === "remove" ? "Total (GST-inclusive) amount" : "Base amount"}
              unit="₹"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
            />
            <NumericInput
              id="gst-rate"
              label="GST rate"
              unit="%"
              value={rateStr}
              onChange={(e) => setRateStr(e.target.value)}
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="GST rate presets"
          >
            {GST_PRESETS.map((slab) => (
              <button
                key={slab}
                aria-pressed={rateStr === slab}
                type="button"
                onClick={() => setRateStr(slab)}
                className={`min-h-[44px] rounded-[8px] border px-3 text-[13px] font-medium transition-colors ${
                  rateStr === slab
                    ? "border-[var(--color-primary)] bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
                    : "border-[var(--color-border)] bg-white text-[var(--color-text-primary)]"
                }`}
              >
                {slab}%
              </button>
            ))}
          </div>

          <p className="calc-description">
            From 22 September 2025, the main rates are 5% and 18%. The 40% rate applies only to
            selected supplies. Check the item and invoice date, then enter a custom rate if needed.
          </p>

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={
            mode === "find-tax"
              ? "GST Tax Amount"
              : mode === "remove"
                ? "Net Base Amount (Excl. GST)"
                : "Total Invoice Amount (Incl. GST)"
          }
          primaryTone="negative"
          primaryValue={
            data
              ? formatCurrencyAmount(
                  mode === "find-tax"
                    ? data.gstAmount
                    : mode === "remove"
                      ? data.baseAmount
                      : data.totalAmount,
                  "INR"
                )
              : "—"
          }
          secondaryResults={
            data
              ? [
                  { label: "Base amount", value: formatCurrencyAmount(data.baseAmount, "INR") },
                  {
                    label: "Total GST",
                    value: formatCurrencyAmount(data.gstAmount, "INR"),
                    tone: "negative",
                  },
                  ...(supplyType === "intra-state"
                    ? [
                        {
                          label: `CGST (${Number(rateStr) / 2}%)`,
                          value: formatCurrencyAmount(data.cgstAmount, "INR"),
                        },
                        {
                          label: `SGST (${Number(rateStr) / 2}%)`,
                          value: formatCurrencyAmount(data.sgstAmount, "INR"),
                        },
                      ]
                    : [
                        {
                          label: `IGST (${rateStr}%)`,
                          value: formatCurrencyAmount(data.igstAmount, "INR"),
                        },
                      ]),
                  {
                    label: "Gross invoice total",
                    value: formatCurrencyAmount(data.totalAmount, "INR"),
                    tone: "primary",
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
