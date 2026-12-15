"use client";

import { useState } from "react";
import { ChartLine, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  calculateStockAverage,
  calculateTargetAverageShares,
  type StockPurchaseRow,
} from "@/calculators/investment/stock-average";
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

interface EditablePurchaseRow {
  id: string;
  shares: string;
  price: string;
  charges: string;
}

const DEFAULT_ROWS: EditablePurchaseRow[] = [
  { id: "lot-1", shares: "100", price: "50", charges: "0" },
  { id: "lot-2", shares: "50", price: "40", charges: "0" },
];

export function StockAverageWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [rows, setRows] = useState<EditablePurchaseRow[]>(DEFAULT_ROWS);
  const [enableTarget, setEnableTarget] = useState(false);
  const [targetAvgStr, setTargetAvgStr] = useState("44");
  const [newBuyPriceStr, setNewBuyPriceStr] = useState("38");
  const [newChargesStr, setNewChargesStr] = useState("0");

  const spec = getCurrencySpec(currency);

  const parsedRows: StockPurchaseRow[] = rows.map((r) => ({
    id: r.id,
    sharesPurchased: Number(r.shares) || 0,
    buyPricePerShare: Number(r.price) || 0,
    transactionCharges: Number(r.charges) || 0,
  }));

  const summary = calculateStockAverage(parsedRows);
  const targetResult = enableTarget
    ? calculateTargetAverageShares({
        currentShares: summary.totalShares,
        currentTotalCost: summary.totalInvestmentCost,
        targetAveragePrice: Number(targetAvgStr) || 0,
        newBuyPricePerShare: Number(newBuyPriceStr) || 0,
        newTransactionCharges: Number(newChargesStr) || 0,
      })
    : null;

  function addRow() {
    setRows((prev) => [
      ...prev,
      { id: `lot-${Date.now()}`, shares: "25", price: "45", charges: "0" },
    ]);
  }

  function removeRow(id: string) {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  }

  function updateRow(id: string, field: keyof EditablePurchaseRow, value: string) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  }

  function handleReset() {
    setRows(DEFAULT_ROWS);
    setEnableTarget(false);
    setTargetAvgStr("44");
    setNewBuyPriceStr("38");
    setNewChargesStr("0");
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          left={
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[13px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          }
          right={<CurrencySelector id="stock-avg-curr" value={currency} onChange={setCurrency} />}
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel="Average purchase price"
          primaryValue={
            summary.totalShares > 0
              ? formatCurrencyAmount(summary.weightedAveragePrice, currency)
              : "—"
          }
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="chart-line"
            iconColor="#15803D"
            title="Stock Average Calculator"
            subtitle="Calculate weighted average share purchase price across multiple buy lots"
            badge={{ label: "Average Cost", tone: "primary", Icon: ChartLine }}
          />

          <div className="space-y-3">
            {rows.map((row, idx) => (
              <div
                key={row.id}
                className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[var(--color-heading)]">
                    Purchase #{idx + 1}
                  </span>
                  {rows.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      aria-label={`Remove purchase ${idx + 1}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[6px] text-[var(--color-text-secondary)] hover:bg-[var(--color-page-bg)] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <NumericInput
                    id={`shares-${row.id}`}
                    label="Shares purchased"
                    value={row.shares}
                    onChange={(e) => updateRow(row.id, "shares", e.target.value)}
                  />
                  <NumericInput
                    id={`price-${row.id}`}
                    label="Buy price per share"
                    unit={spec.symbol}
                    value={row.price}
                    onChange={(e) => updateRow(row.id, "price", e.target.value)}
                  />
                  <NumericInput
                    id={`charges-${row.id}`}
                    label="Transaction charges"
                    unit={spec.symbol}
                    value={row.charges}
                    onChange={(e) => updateRow(row.id, "charges", e.target.value)}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addRow}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-[14px] font-medium text-[var(--color-primary)] hover:bg-[var(--color-selected-bg)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add purchase
            </button>

            <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-page-bg)] p-3">
              <label className="flex min-h-[36px] cursor-pointer items-center gap-2 text-[14px] font-medium text-[var(--color-heading)]">
                <input
                  type="checkbox"
                  checked={enableTarget}
                  onChange={(e) => setEnableTarget(e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)]"
                />
                Calculate shares needed for a target average price
              </label>

              {enableTarget ? (
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <NumericInput
                    id="stock-target-avg"
                    label="Target average price"
                    unit={spec.symbol}
                    value={targetAvgStr}
                    onChange={(e) => setTargetAvgStr(e.target.value)}
                  />
                  <NumericInput
                    id="stock-new-price"
                    label="New buy price"
                    unit={spec.symbol}
                    value={newBuyPriceStr}
                    onChange={(e) => setNewBuyPriceStr(e.target.value)}
                  />
                  <NumericInput
                    id="stock-new-charges"
                    label="New charges"
                    unit={spec.symbol}
                    value={newChargesStr}
                    onChange={(e) => setNewChargesStr(e.target.value)}
                  />
                </div>
              ) : null}
            </div>
          </div>
        </>
      }
      results={
        <CalculatorResult
          primaryLabel="Average purchase price"
          primaryValue={
            summary.totalShares > 0
              ? formatCurrencyAmount(summary.weightedAveragePrice, currency)
              : "—"
          }
          secondaryResults={[
            {
              label: "Total shares",
              value: formatNumber(summary.totalShares, 4),
            },
            {
              label: "Total investment cost",
              value: formatCurrencyAmount(summary.totalInvestmentCost, currency),
            },
            {
              label: "Total transaction charges",
              value: formatCurrencyAmount(summary.totalTransactionCharges, currency),
            },
            ...(targetResult
              ? targetResult.achievable
                ? [
                    {
                      label: "Additional shares required",
                      value: formatNumber(targetResult.additionalSharesRequired, 2),
                    },
                    {
                      label: "Additional capital needed",
                      value: formatCurrencyAmount(targetResult.additionalCost, currency),
                    },
                    {
                      label: "Updated average price",
                      value: formatCurrencyAmount(targetResult.updatedAveragePrice, currency),
                    },
                  ]
                : [
                    {
                      label: "Target status",
                      value: targetResult.reason ?? "Not achievable",
                    },
                  ]
              : []),
          ]}
          criticalNotice={criticalNotice}
        />
      }
    />
  );
}
