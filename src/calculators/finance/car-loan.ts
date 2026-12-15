import { calculateLoanAdvanced } from "@/calculators/finance/loan/engine";
import type { LoanScheduleRow } from "@/calculators/finance/loan/types";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import type { CurrencyCode } from "@/lib/calculation/currency";
import { FinDecimal } from "@/lib/calculation/decimal";

export interface CarLoanInput {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  tradeInLoanBalance: number;
  salesTaxPercent: number;
  tradeInReducesTaxBase: boolean;
  registrationFees: number;
  otherFinancedFees: number;
  annualRatePercent: number;
  termMonths: number;
  currency: CurrencyCode;
}

export interface CarLoanOutput {
  taxableAmount: number;
  salesTaxAmount: number;
  netTradeInEquity: number;
  financedPrincipal: number;
  monthlyPayment: number;
  totalInterest: number;
  totalLoanPayments: number;
  totalVehicleCost: number;
  schedule: readonly LoanScheduleRow[];
}

export function calculateCarLoan(input: CarLoanInput): CalcOutcome<CarLoanOutput> {
  if (!Number.isFinite(input.vehiclePrice) || input.vehiclePrice <= 0) {
    return { ok: false, error: "Vehicle price must be greater than zero." };
  }
  if (
    input.downPayment < 0 ||
    input.tradeInValue < 0 ||
    input.tradeInLoanBalance < 0 ||
    input.salesTaxPercent < 0 ||
    input.registrationFees < 0 ||
    input.otherFinancedFees < 0
  ) {
    return { ok: false, error: "Payments, trade-in, tax, and fees cannot be negative." };
  }
  if (!Number.isFinite(input.termMonths) || input.termMonths < 1 || input.termMonths > 120) {
    return { ok: false, error: "Loan duration must be between 1 and 120 months." };
  }

  const taxableBase = input.tradeInReducesTaxBase
    ? Math.max(0, input.vehiclePrice - input.tradeInValue)
    : input.vehiclePrice;

  const salesTaxAmount = new FinDecimal(taxableBase)
    .times(input.salesTaxPercent)
    .div(100)
    .toNumber();

  const netTradeInEquity = new FinDecimal(input.tradeInValue)
    .minus(input.tradeInLoanBalance)
    .toNumber();

  const financedPrincipal = new FinDecimal(input.vehiclePrice)
    .plus(salesTaxAmount)
    .plus(input.registrationFees)
    .plus(input.otherFinancedFees)
    .minus(input.downPayment)
    .minus(netTradeInEquity)
    .toNumber();

  if (financedPrincipal <= 0) {
    return {
      ok: false,
      error: "Down payment and net trade-in exceed the total vehicle purchase price.",
    };
  }

  const loanRes = calculateLoanAdvanced({
    mode: "amortizing",
    solveFor: "payment",
    principal: financedPrincipal,
    annualRatePercent: input.annualRatePercent,
    rateConvention: "nominal",
    compoundingPerYear: 12,
    paymentFrequency: "monthly",
    durationYears: Math.round(input.termMonths) / 12,
    startDate: "2026-01-01",
    originationFee: 0,
    processingFee: 0,
    feeTreatment: "upfront",
    extraPaymentPerPeriod: 0,
    interestOnlyPeriods: 0,
    balloonAmount: 0,
    currency: input.currency,
  });

  if (!loanRes.ok) {
    return { ok: false, error: loanRes.error.message };
  }

  const totalLoanPayments = new FinDecimal(loanRes.data.totalPrincipalRepaid)
    .plus(loanRes.data.totalInterest)
    .toNumber();

  const totalVehicleCost = new FinDecimal(totalLoanPayments)
    .plus(input.downPayment)
    .plus(Math.max(0, netTradeInEquity))
    .toNumber();

  return {
    ok: true,
    data: {
      taxableAmount: taxableBase,
      salesTaxAmount,
      netTradeInEquity,
      financedPrincipal,
      monthlyPayment: loanRes.data.scheduledPayment,
      totalInterest: loanRes.data.totalInterest,
      totalLoanPayments,
      totalVehicleCost,
      schedule: loanRes.data.schedule,
    },
  };
}
