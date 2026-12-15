"use client";

import { useState } from "react";
import { Coins } from "lucide-react";
import { calculateTip } from "@/calculators/shopping/tip";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorToolbar,
  CurrencySelector,
} from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import {
  formatCurrencyAmount,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";

const TIP_PRESETS = ["10", "15", "18", "20", "25"] as const;

export function TipWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [billStr, setBillStr] = useState("85");
  const [tipMode, setTipMode] = useState<"percent" | "fixed">("percent");
  const [tipValStr, setTipValStr] = useState("18");
  const [taxStr, setTaxStr] = useState("0");
  const [tipAfterTax, setTipAfterTax] = useState(false);
  const [peopleStr, setPeopleStr] = useState("2");

  const spec = getCurrencySpec(currency);

  const outcome = calculateTip({
    billAmount: Number(billStr),
    tipMode,
    tipValue: Number(tipValStr),
    taxPercent: Number(taxStr || "0"),
    tipOnAfterTax: tipAfterTax,
    peopleCount: Math.round(Number(peopleStr)),
  });

  const data = outcome.ok ? outcome.data : null;

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
              Bill & gratuity splitter
            </span>
          }
          right={<CurrencySelector id="tip-curr" value={currency} onChange={setCurrency} />}
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Total Per Person"
          primaryTone="positive"
          primaryValue={data ? formatCurrencyAmount(data.totalPerPerson, currency) : "—"}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="coins"
            iconColor="#15803D"
            title="Tip Calculator"
            subtitle="Split restaurant or service bills with tax and custom tip percentages"
            badge={{ label: "Bill Split", tone: "positive", Icon: Coins }}
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <NumericInput
              id="tip-bill"
              label="Bill subtotal"
              unit={spec.symbol}
              value={billStr}
              onChange={(e) => setBillStr(e.target.value)}
            />
            <NumericInput
              id="tip-people"
              label="Split among people"
              allowDecimal={false}
              value={peopleStr}
              onChange={(e) => setPeopleStr(e.target.value)}
            />
            <UnitSelect
              id="tip-mode"
              label="Tip type"
              value={tipMode}
              onChange={(e) => {
                const next = e.target.value as "percent" | "fixed";
                setTipMode(next);
                setTipValStr(next === "percent" ? "18" : "15");
              }}
              options={[
                { value: "percent", label: "Percentage (%)" },
                { value: "fixed", label: `Fixed Amount (${spec.symbol})` },
              ]}
            />
            <NumericInput
              id="tip-val"
              label={tipMode === "percent" ? "Tip percentage" : "Tip amount"}
              unit={tipMode === "percent" ? "%" : spec.symbol}
              value={tipValStr}
              onChange={(e) => setTipValStr(e.target.value)}
            />
            <NumericInput
              id="tip-tax"
              label="Sales tax (optional)"
              unit="%"
              value={taxStr}
              onChange={(e) => setTaxStr(e.target.value)}
            />
            <UnitSelect
              id="tip-basis"
              label="Tipping basis"
              value={tipAfterTax ? "after" : "before"}
              onChange={(e) => setTipAfterTax(e.target.value === "after")}
              options={[
                { value: "before", label: "Before tax (Subtotal)" },
                { value: "after", label: "After tax (Total)" },
              ]}
            />
          </div>

          {tipMode === "percent" ? (
            <div className="flex flex-wrap gap-1.5" aria-label="Tip presets">
              {TIP_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setTipValStr(p)}
                  className={`min-h-[44px] rounded-[8px] border px-3 text-[13px] font-medium ${
                    tipValStr === p
                      ? "border-[var(--color-primary)] bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
                      : "border-[var(--color-border)] bg-white text-[var(--color-text-primary)]"
                  }`}
                >
                  {p}%
                </button>
              ))}
            </div>
          ) : null}

          {!outcome.ok ? <ErrorMessage message={outcome.error} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Total Per Person"
          primaryTone="positive"
          primaryValue={data ? formatCurrencyAmount(data.totalPerPerson, currency) : "—"}
          primarySubtext={
            data
              ? `Tip per person: ${formatCurrencyAmount(data.tipPerPerson, currency)}`
              : undefined
          }
          secondaryResults={
            data
              ? [
                  {
                    label: "Total tip",
                    value: formatCurrencyAmount(data.tipAmount, currency),
                    tone: "positive",
                  },
                  { label: "Sales tax", value: formatCurrencyAmount(data.taxAmount, currency) },
                  {
                    label: "Total bill",
                    value: formatCurrencyAmount(data.totalBill, currency),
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
