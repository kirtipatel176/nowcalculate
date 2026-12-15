import { calculateLoanAdvanced } from "@/calculators/finance/loan/engine";
import type { LoanScheduleRow } from "@/calculators/finance/loan/types";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";
import type { CurrencyCode } from "@/lib/calculation/currency";
import type { PaymentFrequency } from "@/lib/calculation/date-utils";
import { FinDecimal } from "@/lib/calculation/decimal";

export interface MortgageInput {
  homePrice: number;
  downPaymentMode: "percent" | "amount";
  downPaymentValue: number;
  annualRatePercent: number;
  termYears: number;
  paymentFrequency: PaymentFrequency;
  annualPropertyTax: number;
  annualHomeInsurance: number;
  monthlyPmi: number;
  monthlyHoa: number;
  extraPaymentPerPeriod: number;
  currency: CurrencyCode;
}

export interface MortgageOutput {
  loanPrincipal: number;
  downPaymentAmount: number;
  downPaymentPercent: number;
  principalAndInterest: number;
  propertyTaxPerPeriod: number;
  homeInsurancePerPeriod: number;
  pmiPerPeriod: number;
  hoaPerPeriod: number;
  totalHousingPayment: number;
  totalInterest: number;
  totalLoanRepayment: number;
  effectiveAnnualRatePercent: number;
  totalPeriods: number;
  schedule: readonly LoanScheduleRow[];
}

function periodsPerYear(freq: PaymentFrequency): number {
  if (freq === "monthly") return 12;
  if (freq === "quarterly") return 4;
  if (freq === "semiannual") return 2;
  return 1;
}

export function calculateMortgage(input: MortgageInput): CalcOutcome<MortgageOutput> {
  if (!Number.isFinite(input.homePrice) || input.homePrice <= 0) {
    return { ok: false, error: "Home price must be greater than zero." };
  }
  if (!Number.isFinite(input.downPaymentValue) || input.downPaymentValue < 0) {
    return { ok: false, error: "Down payment cannot be negative." };
  }
  const downAmount =
    input.downPaymentMode === "percent"
      ? new FinDecimal(input.homePrice).times(input.downPaymentValue).div(100).toNumber()
      : input.downPaymentValue;

  if (downAmount >= input.homePrice) {
    return { ok: false, error: "Down payment must be less than the home price." };
  }
  const loanPrincipal = new FinDecimal(input.homePrice).minus(downAmount).toNumber();
  const downPaymentPercent = new FinDecimal(downAmount).div(input.homePrice).times(100).toNumber();

  const loanRes = calculateLoanAdvanced({
    mode: "amortizing",
    solveFor: "payment",
    principal: loanPrincipal,
    annualRatePercent: input.annualRatePercent,
    rateConvention: "nominal",
    compoundingPerYear: 12,
    paymentFrequency: input.paymentFrequency,
    durationYears: input.termYears,
    startDate: "2026-01-01",
    originationFee: 0,
    processingFee: 0,
    feeTreatment: "upfront",
    extraPaymentPerPeriod: Math.max(0, input.extraPaymentPerPeriod),
    interestOnlyPeriods: 0,
    balloonAmount: 0,
    currency: input.currency,
  });

  if (!loanRes.ok) {
    return { ok: false, error: loanRes.error.message };
  }

  const ppy = periodsPerYear(input.paymentFrequency);
  const propertyTaxPerPeriod = new FinDecimal(Math.max(0, input.annualPropertyTax))
    .div(ppy)
    .toNumber();
  const homeInsurancePerPeriod = new FinDecimal(Math.max(0, input.annualHomeInsurance))
    .div(ppy)
    .toNumber();
  const monthlyFactor = 12 / ppy;
  const pmiPerPeriod = new FinDecimal(Math.max(0, input.monthlyPmi))
    .times(monthlyFactor)
    .toNumber();
  const hoaPerPeriod = new FinDecimal(Math.max(0, input.monthlyHoa))
    .times(monthlyFactor)
    .toNumber();

  const totalHousingPayment = new FinDecimal(loanRes.data.scheduledPayment)
    .plus(propertyTaxPerPeriod)
    .plus(homeInsurancePerPeriod)
    .plus(pmiPerPeriod)
    .plus(hoaPerPeriod)
    .toNumber();

  const totalLoanRepayment = new FinDecimal(loanRes.data.totalPrincipalRepaid)
    .plus(loanRes.data.totalInterest)
    .toNumber();

  return {
    ok: true,
    data: {
      loanPrincipal,
      downPaymentAmount: downAmount,
      downPaymentPercent,
      principalAndInterest: loanRes.data.scheduledPayment,
      propertyTaxPerPeriod,
      homeInsurancePerPeriod,
      pmiPerPeriod,
      hoaPerPeriod,
      totalHousingPayment,
      totalInterest: loanRes.data.totalInterest,
      totalLoanRepayment,
      effectiveAnnualRatePercent: loanRes.data.effectiveAnnualRatePercent,
      totalPeriods: loanRes.data.totalPeriods,
      schedule: loanRes.data.schedule,
    },
  };
}
