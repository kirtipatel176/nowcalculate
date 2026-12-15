"use client";

import { useState } from "react";
import { Plus, Tag, Trash2 } from "lucide-react";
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
  calculateDiscount,
  calculateDiscountPercentageFromPrices,
  calculateDiscountWithTax,
  calculateFixedDiscount,
  calculateOriginalPriceFromSale,
  calculateSequentialDiscounts,
  type DiscountMode,
} from "@/calculators/shopping/discount";
import {
  formatCurrencyAmount,
  getCurrencySpec,
  type CurrencyCode,
} from "@/lib/calculation/currency";
import { validateNumericInput } from "@/lib/validation/numeric";

export function DiscountWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<DiscountMode>("discounted-price");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [priceStr, setPriceStr] = useState("2000");
  const [discountStr, setDiscountStr] = useState("25");
  const [salePriceStr, setSalePriceStr] = useState("1500");
  const [fixedAmountStr, setFixedAmountStr] = useState("500");
  const [seqDiscounts, setSeqDiscounts] = useState<string[]>(["20", "10"]);
  const [taxStr, setTaxStr] = useState("18");
  const [taxMode, setTaxMode] = useState<"tax-exclusive" | "tax-inclusive">("tax-exclusive");
  const [taxOrder, setTaxOrder] = useState<"after-discount" | "before-discount">("after-discount");

  const spec = getCurrencySpec(currency);

  const vPrice = validateNumericInput(priceStr, {
    required: true,
    min: 0,
    label: "Original price",
  });
  const vDisc = validateNumericInput(discountStr, {
    required: true,
    min: 0,
    max: 100,
    label: "Discount",
  });
  const vSale = validateNumericInput(salePriceStr, { required: true, min: 0, label: "Sale price" });
  const vFixed = validateNumericInput(fixedAmountStr, {
    required: true,
    min: 0,
    label: "Discount amount",
  });
  const vTax = validateNumericInput(taxStr, { required: true, min: 0, label: "Tax rate" });

  let primaryLabel = "Final price";
  let primaryValue = "—";
  let primaryTone: "primary" | "positive" | "negative" = "positive";
  let errorMsg: string | null = null;
  let secondaryResults: {
    label: string;
    value: string;
    tone?: "primary" | "positive" | "negative";
  }[] = [];

  if (mode === "discounted-price" && vPrice.valid && vDisc.valid) {
    const res = calculateDiscount(vPrice.value ?? 0, vDisc.value ?? 0, 0, spec.minorUnits);
    if (res.ok) {
      primaryLabel = "Final price";
      primaryValue = formatCurrencyAmount(res.data.finalPrice, currency);
      secondaryResults = [
        { label: "Original price", value: formatCurrencyAmount(res.data.originalPrice, currency) },
        {
          label: "Total savings",
          value: formatCurrencyAmount(res.data.savingsAmount, currency),
          tone: "positive",
        },
        { label: "Effective discount", value: `${res.data.effectiveDiscountPercent}%` },
      ];
    } else errorMsg = res.error;
  } else if (mode === "find-discount-percent" && vPrice.valid && vSale.valid) {
    const res = calculateDiscountPercentageFromPrices(
      vPrice.value ?? 0,
      vSale.value ?? 0,
      spec.minorUnits
    );
    if (res.ok) {
      primaryLabel = res.data.isPriceIncrease ? "Price increase" : "Discount percentage";
      primaryTone = res.data.isPriceIncrease ? "negative" : "positive";
      primaryValue = `${Math.abs(res.data.effectiveDiscountPercent)}%`;
      secondaryResults = [
        { label: "Original price", value: formatCurrencyAmount(res.data.originalPrice, currency) },
        { label: "Sale price", value: formatCurrencyAmount(res.data.finalPrice, currency) },
        {
          label: res.data.isPriceIncrease ? "Price difference" : "Total savings",
          value: formatCurrencyAmount(Math.abs(res.data.savingsAmount), currency),
          tone: res.data.isPriceIncrease ? "negative" : "positive",
        },
      ];
    } else errorMsg = res.error;
  } else if (mode === "find-original-price" && vSale.valid && vDisc.valid) {
    const res = calculateOriginalPriceFromSale(vSale.value ?? 0, vDisc.value ?? 0, spec.minorUnits);
    if (res.ok) {
      primaryLabel = "Original price";
      primaryTone = "primary";
      primaryValue = formatCurrencyAmount(res.data.originalPrice, currency);
      secondaryResults = [
        { label: "Sale price", value: formatCurrencyAmount(res.data.finalPrice, currency) },
        {
          label: "Total savings",
          value: formatCurrencyAmount(res.data.savingsAmount, currency),
          tone: "positive",
        },
      ];
    } else errorMsg = res.error;
  } else if (mode === "sequential-discounts" && vPrice.valid) {
    const nums = seqDiscounts.map((d) => Number(d));
    if (nums.some((n) => !Number.isFinite(n))) {
      errorMsg = "Enter valid discount percentages.";
    } else {
      const res = calculateSequentialDiscounts(vPrice.value ?? 0, nums, spec.minorUnits);
      if (res.ok) {
        primaryLabel = "Final price";
        primaryValue = formatCurrencyAmount(res.data.finalPrice, currency);
        secondaryResults = [
          {
            label: "Original price",
            value: formatCurrencyAmount(res.data.originalPrice, currency),
          },
          {
            label: "Total savings",
            value: formatCurrencyAmount(res.data.savingsAmount, currency),
            tone: "positive",
          },
          { label: "Effective discount", value: `${res.data.effectiveDiscountPercent}%` },
        ];
      } else errorMsg = res.error;
    }
  } else if (mode === "fixed-discount" && vPrice.valid && vFixed.valid) {
    const res = calculateFixedDiscount(vPrice.value ?? 0, vFixed.value ?? 0, spec.minorUnits);
    if (res.ok) {
      primaryLabel = "Final price";
      primaryValue = formatCurrencyAmount(res.data.finalPrice, currency);
      secondaryResults = [
        { label: "Original price", value: formatCurrencyAmount(res.data.originalPrice, currency) },
        {
          label: "Total savings",
          value: formatCurrencyAmount(res.data.savingsAmount, currency),
          tone: "positive",
        },
        { label: "Effective discount", value: `${res.data.effectiveDiscountPercent}%` },
      ];
    } else errorMsg = res.error;
  } else if (mode === "discount-with-tax" && vPrice.valid && vDisc.valid && vTax.valid) {
    const res = calculateDiscountWithTax({
      originalPrice: vPrice.value ?? 0,
      discountPercent: vDisc.value ?? 0,
      taxRatePercent: vTax.value ?? 0,
      taxMode,
      taxOrder,
      minorUnits: spec.minorUnits,
    });
    if (res.ok) {
      primaryLabel = "Final price (with tax)";
      primaryValue = formatCurrencyAmount(res.data.finalPrice, currency);
      secondaryResults = [
        {
          label: "Total savings",
          value: formatCurrencyAmount(res.data.savingsAmount, currency),
          tone: "positive",
        },
        {
          label: "Price after discount",
          value: formatCurrencyAmount(res.data.discountedPrice, currency),
        },
        { label: "Tax amount", value: formatCurrencyAmount(res.data.taxAmount, currency) },
      ];
    } else errorMsg = res.error;
  }

  function handleReset() {
    setMode("discounted-price");
    setPriceStr("2000");
    setDiscountStr("25");
    setSalePriceStr("1500");
    setFixedAmountStr("500");
    setSeqDiscounts(["20", "10"]);
    setTaxStr("18");
    setTaxMode("tax-exclusive");
    setTaxOrder("after-discount");
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          modeLabel="Discount mode"
          left={
            <select
              id="discount-mode"
              aria-label="Discount mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as DiscountMode)}
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[14px] font-medium text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none sm:w-auto md:min-h-[40px]"
            >
              <option value="discounted-price">Calculate discounted price</option>
              <option value="find-discount-percent">Find discount percentage</option>
              <option value="find-original-price">Find original price</option>
              <option value="sequential-discounts">Multiple sequential discounts</option>
              <option value="fixed-discount">Fixed-amount discount</option>
              <option value="discount-with-tax">Discount with tax</option>
            </select>
          }
          right={
            <CurrencySelector id="discount-currency" value={currency} onChange={setCurrency} />
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel={primaryLabel}
          primaryTone={primaryTone}
          primaryValue={primaryValue}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="tag"
            iconColor="#DC2626"
            title="Discount Calculator"
            subtitle="Check final sale price, total savings, and tax"
            badge={{
              label: "Instant Savings",
              tone: "negative",
              Icon: Tag,
            }}
          />
          {mode !== "find-original-price" ? (
            <NumericInput
              id="disc-orig-price"
              label="Original price"
              unit={spec.symbol}
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value)}
              error={vPrice.error}
            />
          ) : null}

          {mode === "find-discount-percent" || mode === "find-original-price" ? (
            <NumericInput
              id="disc-sale-price"
              label="Sale price"
              unit={spec.symbol}
              value={salePriceStr}
              onChange={(e) => setSalePriceStr(e.target.value)}
              error={vSale.error}
            />
          ) : null}

          {mode === "discounted-price" ||
          mode === "find-original-price" ||
          mode === "discount-with-tax" ? (
            <NumericInput
              id="disc-percent"
              label="Discount"
              unit="%"
              value={discountStr}
              onChange={(e) => setDiscountStr(e.target.value)}
              error={vDisc.error}
            />
          ) : null}

          {mode === "fixed-discount" ? (
            <NumericInput
              id="disc-fixed-amt"
              label="Discount amount"
              unit={spec.symbol}
              value={fixedAmountStr}
              onChange={(e) => setFixedAmountStr(e.target.value)}
              error={vFixed.error}
            />
          ) : null}

          {mode === "sequential-discounts" ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[var(--color-text-primary)]">
                  Sequential discounts
                </span>
                <button
                  type="button"
                  onClick={() => setSeqDiscounts((prev) => [...prev, "5"])}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[6px] border border-[var(--color-border)] px-2.5 text-[12px] font-medium text-[var(--color-primary)]"
                >
                  <Plus size={14} aria-hidden="true" />
                  Add discount
                </button>
              </div>
              {seqDiscounts.map((val, idx) => (
                <div key={idx} className="flex items-end gap-2">
                  <div className="flex-1">
                    <NumericInput
                      id={`disc-seq-${idx}`}
                      label={`Discount ${idx + 1}`}
                      unit="%"
                      value={val}
                      onChange={(e) =>
                        setSeqDiscounts((prev) =>
                          prev.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                    />
                  </div>
                  {seqDiscounts.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove discount ${idx + 1}`}
                      onClick={() => setSeqDiscounts((prev) => prev.filter((_, i) => i !== idx))}
                      className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-error)] md:h-[40px]"
                    >
                      <Trash2 size={15} />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          {mode === "discount-with-tax" ? (
            <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
              <NumericInput
                id="disc-tax-rate"
                label="Tax rate"
                unit="%"
                value={taxStr}
                onChange={(e) => setTaxStr(e.target.value)}
                error={vTax.error}
              />
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <UnitSelect
                  id="disc-tax-mode"
                  label="Price includes tax?"
                  value={taxMode}
                  onChange={(e) => setTaxMode(e.target.value as "tax-exclusive" | "tax-inclusive")}
                  options={[
                    { value: "tax-exclusive", label: "Tax-exclusive (add tax)" },
                    { value: "tax-inclusive", label: "Tax-inclusive (included)" },
                  ]}
                />
                {taxMode === "tax-exclusive" ? (
                  <UnitSelect
                    id="disc-tax-order"
                    label="Apply tax"
                    value={taxOrder}
                    onChange={(e) =>
                      setTaxOrder(e.target.value as "after-discount" | "before-discount")
                    }
                    options={[
                      { value: "after-discount", label: "After discount" },
                      { value: "before-discount", label: "Before discount" },
                    ]}
                  />
                ) : null}
              </div>
            </div>
          ) : null}

          {errorMsg ? <ErrorMessage message={errorMsg} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryTone={primaryTone}
          primaryValue={primaryValue}
          secondaryResults={secondaryResults}
          criticalNotice={
            criticalNotice ??
            (mode === "discount-with-tax"
              ? "Mathematical price estimate only. Actual tax rules vary by jurisdiction."
              : undefined)
          }
          onReset={handleReset}
        />
      }
    />
  );
}
