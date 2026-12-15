import type { CurrencyCode } from "@/lib/calculation/currency";

export type EmiCalculationMode = "reducing-balance" | "flat-rate";
export type EmiTenureUnit = "months" | "years";
export type FeeType = "fixed" | "percent";
export type FeeTreatment = "upfront" | "financed";
export type PrepaymentStrategy = "reduce-tenure" | "reduce-emi";
export type EmiInterestRateType = "fixed" | "variable";

export interface EmiRateChange {
  effectiveMonth: number;
  annualRatePercent: number;
}

export interface EmiCalculatorInput {
  loanAmount: number;
  downPayment?: number;
  annualRatePercent: number;
  tenureValue: number;
  tenureUnit?: EmiTenureUnit;
  currency?: CurrencyCode;
  calculationMode?: EmiCalculationMode;
  interestRateType?: EmiInterestRateType;
  rateChanges?: EmiRateChange[];
  startDate?: string;
  firstPaymentDate?: string;
  processingFeeType?: FeeType;
  processingFeeValue?: number;
  feeTreatment?: FeeTreatment;
  extraMonthlyPayment?: number;
  oneTimePrepaymentAmount?: number;
  oneTimePrepaymentMonth?: number;
  recurringAnnualPrepayment?: number;
  prepaymentStrategy?: PrepaymentStrategy;
}

export interface EmiAmortizationRow {
  period: number;
  paymentDate: string;
  openingBalance: number;
  scheduledPayment: number;
  interestPortion: number;
  principalPortion: number;
  additionalPayment: number;
  totalPayment: number;
  closingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface EmiYearlyRow {
  year: number;
  openingBalance: number;
  scheduledPayment: number;
  interestPortion: number;
  principalPortion: number;
  additionalPayment: number;
  closingBalance: number;
}

export interface EmiMethodComparison {
  reducingMonthlyEmi: number;
  reducingTotalInterest: number;
  reducingTotalRepayment: number;
  reducingActualYearlyRatePercent: number;
  flatMonthlyEmi: number;
  flatTotalInterest: number;
  flatTotalRepayment: number;
  flatActualYearlyRatePercent: number;
  monthlyPaymentDifference: number;
  totalInterestDifference: number;
}

export interface EmiCalculatorOutput {
  currency: CurrencyCode;
  calculationMode: EmiCalculationMode;
  grossLoanAmount: number;
  downPayment: number;
  netPrincipal: number;
  financedPrincipal: number;
  totalFees: number;
  upfrontFees: number;
  financedFees: number;
  monthlyEmi: number;
  revisedEmi: number | null;
  tenureMonths: number;
  actualMonths: number;
  monthsSaved: number;
  totalInterest: number;
  baselineTotalInterest: number;
  interestSaved: number;
  totalScheduledRepayment: number;
  totalBorrowingCost: number;
  totalCashOutflow: number;
  actualYearlyBorrowingRatePercent: number;
  payoffDate: string;
  comparison: EmiMethodComparison;
  monthlySchedule: EmiAmortizationRow[];
  yearlySchedule: EmiYearlyRow[];
}
