import Decimal from "decimal.js";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type DiscountMode =
  | "discounted-price"
  | "find-discount-percent"
  | "find-original-price"
  | "sequential-discounts"
  | "fixed-discount"
  | "discount-with-tax";

export interface DiscountOutput {
  originalPrice: number;
  savingsAmount: number;
  discountedPrice: number;
  taxAmount: number;
  finalPrice: number;
  effectiveDiscountPercent: number;
  isPriceIncrease?: boolean;
}

function roundMoney(d: Decimal, minorUnits = 2): number {
  return d.toDecimalPlaces(minorUnits, Decimal.ROUND_HALF_UP).toNumber();
}

export function calculateDiscount(
  originalPrice: number,
  discountPercent: number,
  taxPercent = 0,
  minorUnits = 2
): CalcOutcome<DiscountOutput> {
  if (
    !Number.isFinite(originalPrice) ||
    !Number.isFinite(discountPercent) ||
    !Number.isFinite(taxPercent)
  ) {
    return { ok: false, error: "Enter valid numeric values." };
  }
  if (originalPrice < 0 || discountPercent < 0 || discountPercent > 100 || taxPercent < 0) {
    return { ok: false, error: "Price and tax must be non-negative and discount 0–100%." };
  }

  const price = new Decimal(originalPrice);
  const savings = price.times(discountPercent).div(100);
  const discounted = price.minus(savings);
  const tax = discounted.times(taxPercent).div(100);
  const finalPrice = discounted.plus(tax);

  return {
    ok: true,
    data: {
      originalPrice: roundMoney(price, minorUnits),
      savingsAmount: roundMoney(savings, minorUnits),
      discountedPrice: roundMoney(discounted, minorUnits),
      taxAmount: roundMoney(tax, minorUnits),
      finalPrice: roundMoney(finalPrice, minorUnits),
      effectiveDiscountPercent: roundMoney(new Decimal(discountPercent), 2),
    },
  };
}

export function calculateDiscountPercentageFromPrices(
  originalPrice: number,
  salePrice: number,
  minorUnits = 2
): CalcOutcome<DiscountOutput> {
  if (!Number.isFinite(originalPrice) || !Number.isFinite(salePrice)) {
    return { ok: false, error: "Enter valid numeric values." };
  }
  if (originalPrice <= 0) {
    return { ok: false, error: "Original price must be greater than zero." };
  }
  if (salePrice < 0) {
    return { ok: false, error: "Sale price cannot be negative." };
  }

  const orig = new Decimal(originalPrice);
  const sale = new Decimal(salePrice);
  const diff = orig.minus(sale);
  const pct = diff.div(orig).times(100);

  return {
    ok: true,
    data: {
      originalPrice: roundMoney(orig, minorUnits),
      savingsAmount: roundMoney(diff, minorUnits),
      discountedPrice: roundMoney(sale, minorUnits),
      taxAmount: 0,
      finalPrice: roundMoney(sale, minorUnits),
      effectiveDiscountPercent: roundMoney(pct, 2),
      isPriceIncrease: sale.gt(orig),
    },
  };
}

export function calculateOriginalPriceFromSale(
  salePrice: number,
  discountPercent: number,
  minorUnits = 2
): CalcOutcome<DiscountOutput> {
  if (!Number.isFinite(salePrice) || !Number.isFinite(discountPercent)) {
    return { ok: false, error: "Enter valid numeric values." };
  }
  if (salePrice < 0 || discountPercent < 0) {
    return { ok: false, error: "Sale price and discount must be non-negative." };
  }
  if (discountPercent >= 100) {
    return {
      ok: false,
      error: "A 100% discount cannot uniquely recover the original price.",
    };
  }

  const sale = new Decimal(salePrice);
  const factor = new Decimal(1).minus(new Decimal(discountPercent).div(100));
  const orig = sale.div(factor);
  const savings = orig.minus(sale);

  return {
    ok: true,
    data: {
      originalPrice: roundMoney(orig, minorUnits),
      savingsAmount: roundMoney(savings, minorUnits),
      discountedPrice: roundMoney(sale, minorUnits),
      taxAmount: 0,
      finalPrice: roundMoney(sale, minorUnits),
      effectiveDiscountPercent: roundMoney(new Decimal(discountPercent), 2),
    },
  };
}

export function calculateSequentialDiscounts(
  originalPrice: number,
  discountPercents: readonly number[],
  minorUnits = 2
): CalcOutcome<DiscountOutput> {
  if (!Number.isFinite(originalPrice) || originalPrice < 0) {
    return { ok: false, error: "Original price must be non-negative." };
  }
  if (discountPercents.length === 0) {
    return { ok: false, error: "Add at least one discount." };
  }

  let running = new Decimal(originalPrice);
  for (const d of discountPercents) {
    if (!Number.isFinite(d) || d < 0 || d > 100) {
      return { ok: false, error: "Each discount must be between 0% and 100%." };
    }
    running = running.times(new Decimal(1).minus(new Decimal(d).div(100)));
  }

  const orig = new Decimal(originalPrice);
  const savings = orig.minus(running);
  const effPct = orig.gt(0) ? savings.div(orig).times(100) : new Decimal(0);

  return {
    ok: true,
    data: {
      originalPrice: roundMoney(orig, minorUnits),
      savingsAmount: roundMoney(savings, minorUnits),
      discountedPrice: roundMoney(running, minorUnits),
      taxAmount: 0,
      finalPrice: roundMoney(running, minorUnits),
      effectiveDiscountPercent: roundMoney(effPct, 2),
    },
  };
}

export function calculateFixedDiscount(
  originalPrice: number,
  discountAmount: number,
  minorUnits = 2
): CalcOutcome<DiscountOutput> {
  if (!Number.isFinite(originalPrice) || !Number.isFinite(discountAmount)) {
    return { ok: false, error: "Enter valid numeric values." };
  }
  if (originalPrice < 0 || discountAmount < 0) {
    return { ok: false, error: "Price and discount amount must be non-negative." };
  }
  if (discountAmount > originalPrice) {
    return { ok: false, error: "Discount amount cannot exceed the original price." };
  }

  const orig = new Decimal(originalPrice);
  const savings = new Decimal(discountAmount);
  const finalPrice = orig.minus(savings);
  const effPct = orig.gt(0) ? savings.div(orig).times(100) : new Decimal(0);

  return {
    ok: true,
    data: {
      originalPrice: roundMoney(orig, minorUnits),
      savingsAmount: roundMoney(savings, minorUnits),
      discountedPrice: roundMoney(finalPrice, minorUnits),
      taxAmount: 0,
      finalPrice: roundMoney(finalPrice, minorUnits),
      effectiveDiscountPercent: roundMoney(effPct, 2),
    },
  };
}

export function calculateDiscountWithTax(input: {
  originalPrice: number;
  discountPercent: number;
  taxRatePercent: number;
  taxMode: "tax-exclusive" | "tax-inclusive";
  taxOrder: "after-discount" | "before-discount";
  minorUnits?: number;
}): CalcOutcome<DiscountOutput> {
  const minorUnits = input.minorUnits ?? 2;
  if (
    !Number.isFinite(input.originalPrice) ||
    !Number.isFinite(input.discountPercent) ||
    !Number.isFinite(input.taxRatePercent)
  ) {
    return { ok: false, error: "Enter valid numeric values." };
  }
  if (
    input.originalPrice < 0 ||
    input.discountPercent < 0 ||
    input.discountPercent > 100 ||
    input.taxRatePercent < 0
  ) {
    return { ok: false, error: "Price and tax must be non-negative and discount 0–100%." };
  }

  const orig = new Decimal(input.originalPrice);
  const discRate = new Decimal(input.discountPercent).div(100);
  const taxRate = new Decimal(input.taxRatePercent).div(100);

  if (input.taxMode === "tax-inclusive") {
    // Original price already includes tax; discount reduces the tax-inclusive price proportionally
    const preTaxOrig = orig.div(new Decimal(1).plus(taxRate));
    const finalPrice = orig.times(new Decimal(1).minus(discRate));
    const savings = orig.minus(finalPrice);
    const preTaxFinal = finalPrice.div(new Decimal(1).plus(taxRate));
    const taxAmount = finalPrice.minus(preTaxFinal);

    return {
      ok: true,
      data: {
        originalPrice: roundMoney(preTaxOrig, minorUnits),
        savingsAmount: roundMoney(savings, minorUnits),
        discountedPrice: roundMoney(preTaxFinal, minorUnits),
        taxAmount: roundMoney(taxAmount, minorUnits),
        finalPrice: roundMoney(finalPrice, minorUnits),
        effectiveDiscountPercent: roundMoney(new Decimal(input.discountPercent), 2),
      },
    };
  }

  const savings = orig.times(discRate);
  const discounted = orig.minus(savings);
  const taxBase = input.taxOrder === "after-discount" ? discounted : orig;
  const taxAmount = taxBase.times(taxRate);
  const finalPrice = discounted.plus(taxAmount);

  return {
    ok: true,
    data: {
      originalPrice: roundMoney(orig, minorUnits),
      savingsAmount: roundMoney(savings, minorUnits),
      discountedPrice: roundMoney(discounted, minorUnits),
      taxAmount: roundMoney(taxAmount, minorUnits),
      finalPrice: roundMoney(finalPrice, minorUnits),
      effectiveDiscountPercent: roundMoney(new Decimal(input.discountPercent), 2),
    },
  };
}
