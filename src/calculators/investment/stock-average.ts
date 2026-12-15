import Decimal from "decimal.js";

export interface StockPurchaseRow {
  id?: string;
  sharesPurchased: number;
  buyPricePerShare: number;
  transactionCharges?: number;
}

export interface StockAverageResult {
  totalShares: number;
  totalInvestmentCost: number;
  totalTransactionCharges: number;
  weightedAveragePrice: number;
}

export interface TargetAverageResult {
  achievable: boolean;
  reason?: string;
  additionalSharesRequired: number;
  additionalCost: number;
  updatedTotalShares: number;
  updatedTotalCost: number;
  updatedAveragePrice: number;
}

/**
 * Calculates total shares, total investment cost, and weighted average purchase price
 * across multiple share purchase lots using Decimal.js.
 */
export function calculateStockAverage(rows: readonly StockPurchaseRow[]): StockAverageResult {
  let totalShares = new Decimal(0);
  let totalCost = new Decimal(0);
  let totalCharges = new Decimal(0);

  for (const row of rows) {
    const shares = new Decimal(Number.isFinite(row.sharesPurchased) ? row.sharesPurchased : 0);
    const price = new Decimal(Number.isFinite(row.buyPricePerShare) ? row.buyPricePerShare : 0);
    const charges = new Decimal(
      row.transactionCharges !== undefined && Number.isFinite(row.transactionCharges)
        ? row.transactionCharges
        : 0
    );

    if (shares.lte(0) || price.lt(0) || charges.lt(0)) {
      continue;
    }

    totalShares = totalShares.plus(shares);
    totalCost = totalCost.plus(shares.times(price)).plus(charges);
    totalCharges = totalCharges.plus(charges);
  }

  const weightedAveragePrice = totalShares.gt(0)
    ? totalCost.dividedBy(totalShares)
    : new Decimal(0);

  return {
    totalShares: totalShares.toNumber(),
    totalInvestmentCost: totalCost.toDecimalPlaces(2).toNumber(),
    totalTransactionCharges: totalCharges.toDecimalPlaces(2).toNumber(),
    weightedAveragePrice: weightedAveragePrice.toDecimalPlaces(4).toNumber(),
  };
}

/**
 * Calculates additional shares required at a given buy price to reach a target average price.
 */
export function calculateTargetAverageShares(params: {
  currentShares: number;
  currentTotalCost: number;
  targetAveragePrice: number;
  newBuyPricePerShare: number;
  newTransactionCharges?: number;
}): TargetAverageResult {
  if (
    !Number.isFinite(params.currentShares) ||
    !Number.isFinite(params.currentTotalCost) ||
    !Number.isFinite(params.targetAveragePrice) ||
    !Number.isFinite(params.newBuyPricePerShare) ||
    (params.newTransactionCharges !== undefined && !Number.isFinite(params.newTransactionCharges))
  ) {
    return {
      achievable: false,
      reason: "Enter valid finite numeric values for target average calculation.",
      additionalSharesRequired: 0,
      additionalCost: 0,
      updatedTotalShares: 0,
      updatedTotalCost: 0,
      updatedAveragePrice: 0,
    };
  }
  const S = new Decimal(params.currentShares);
  const C = new Decimal(params.currentTotalCost);
  const T = new Decimal(params.targetAveragePrice);
  const P = new Decimal(params.newBuyPricePerShare);
  const F = new Decimal(params.newTransactionCharges ?? 0);

  if (S.lte(0) || C.lt(0) || T.lte(0) || P.lte(0) || F.lt(0)) {
    return {
      achievable: false,
      reason: "Enter positive values for current holdings, target average, and new buy price.",
      additionalSharesRequired: 0,
      additionalCost: 0,
      updatedTotalShares: S.toNumber(),
      updatedTotalCost: C.toNumber(),
      updatedAveragePrice: S.gt(0) ? C.dividedBy(S).toDecimalPlaces(4).toNumber() : 0,
    };
  }

  const currentAvg = C.dividedBy(S);
  if (T.eq(P)) {
    return {
      achievable: false,
      reason: "Target average price cannot equal the new buy price unless current average already equals it.",
      additionalSharesRequired: 0,
      additionalCost: 0,
      updatedTotalShares: S.toNumber(),
      updatedTotalCost: C.toNumber(),
      updatedAveragePrice: currentAvg.toDecimalPlaces(4).toNumber(),
    };
  }

  const numerator = C.plus(F).minus(T.times(S));
  const denominator = T.minus(P);
  const x = numerator.dividedBy(denominator);

  if (x.lte(0)) {
    return {
      achievable: false,
      reason:
        P.lt(currentAvg) && T.gt(currentAvg)
          ? "Your current average is already below the target."
          : "Target average cannot be reached by buying at this price.",
      additionalSharesRequired: 0,
      additionalCost: 0,
      updatedTotalShares: S.toNumber(),
      updatedTotalCost: C.toNumber(),
      updatedAveragePrice: currentAvg.toDecimalPlaces(4).toNumber(),
    };
  }

  const additionalCost = x.times(P).plus(F);
  const updatedTotalShares = S.plus(x);
  const updatedTotalCost = C.plus(additionalCost);
  const updatedAveragePrice = updatedTotalCost.dividedBy(updatedTotalShares);

  return {
    achievable: true,
    additionalSharesRequired: x.toDecimalPlaces(4).toNumber(),
    additionalCost: additionalCost.toDecimalPlaces(2).toNumber(),
    updatedTotalShares: updatedTotalShares.toDecimalPlaces(4).toNumber(),
    updatedTotalCost: updatedTotalCost.toDecimalPlaces(2).toNumber(),
    updatedAveragePrice: updatedAveragePrice.toDecimalPlaces(4).toNumber(),
  };
}
