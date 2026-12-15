import type { CurrencyCode } from "@/lib/calculation/currency";
import type { PaymentFrequency } from "@/lib/calculation/date-utils";
import type { RateConvention } from "@/lib/calculation/interest-rate";

export type LoanRepaymentMode =
  "amortizing" | "interest-only" | "balloon" | "single-payment" | "flat-rate";

export type LoanSolveTarget = "payment" | "principal" | "duration" | "interest-rate";
export type InterestOnlyAfterward = "balloon" | "amortizing";
export type SinglePaymentInterestMethod = "compound" | "simple";
export type LoanInterestRateType = "fixed" | "variable";

export interface LoanRateChange {
  effectivePeriod: number;
  annualRatePercent: number;
}

export interface LoanCalculatorInput {
  mode?: LoanRepaymentMode;
  solveFor?: LoanSolveTarget;
  principal: number;
  annualRatePercent: number;
  rateConvention?: RateConvention;
  durationYears: number;
  paymentFrequency?: PaymentFrequency;
  compoundingPerYear?: 1 | 2 | 4 | 12 | 365;
  targetPayment?: number;
  interestOnlyPeriods?: number;
  interestOnlyAfterward?: InterestOnlyAfterward;
  balloonAmount?: number;
  singlePaymentInterestMethod?: SinglePaymentInterestMethod;
  extraPaymentPerPeriod?: number;
  oneTimeExtraPaymentAmount?: number;
  oneTimeExtraPaymentPeriod?: number;
  originationFee?: number;
  processingFee?: number;
  processingFeeType?: "fixed" | "percent";
  feeTreatment?: "upfront" | "financed";
  interestRateType?: LoanInterestRateType;
  rateChanges?: LoanRateChange[];
  startDate?: string;
  firstPaymentDate?: string;
  currency?: CurrencyCode;
}

export interface LoanScheduleRow {
  period: number;
  paymentDate: string;
  openingBalance: number;
  scheduledPayment: number;
  interestPortion: number;
  principalPortion: number;
  extraPayment: number;
  balloonPayment: number;
  totalPayment: number;
  closingBalance: number;
  cumulativeInterest: number;
}

export interface LoanYearlyRow {
  year: number;
  openingBalance: number;
  scheduledPayment: number;
  interestPortion: number;
  principalPortion: number;
  extraPayment: number;
  balloonPayment: number;
  closingBalance: number;
}

export interface LoanCalculatorOutput {
  currency: CurrencyCode;
  mode: LoanRepaymentMode;
  solveFor: LoanSolveTarget;
  paymentFrequency: PaymentFrequency;
  periodsPerYear: number;
  totalPeriods: number;
  financedPrincipal: number;
  totalFees: number;
  upfrontFees: number;
  financedFees: number;
  scheduledPayment: number;
  finalPaymentAmount: number;
  solvedValue: number;
  solvedLabel: string;
  balloonPayment: number;
  totalInterest: number;
  totalPrincipalRepaid: number;
  totalBorrowingCost: number;
  interestSaved: number;
  periodsSaved: number;
  effectiveAnnualRatePercent: number;
  nominalRatePercent: number;
  payoffDate: string;
  schedule: LoanScheduleRow[];
  yearlySchedule: LoanYearlyRow[];
}
