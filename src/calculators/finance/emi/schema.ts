import { z } from "zod";
import { parseStrictIsoDate } from "@/lib/calculation/date-utils";

export const emiRateChangeSchema = z.object({
  effectiveMonth: z.number().int().min(2, "Rate change month must be at least 2.").max(600),
  annualRatePercent: z
    .number()
    .finite()
    .min(0, "Interest rate cannot be negative.")
    .max(100, "Interest rate cannot exceed 100%."),
});

export const emiInputSchema = z
  .object({
    loanAmount: z.number().finite().positive("Loan amount must be greater than zero.").max(1e12),
    downPayment: z.number().finite().min(0, "Down payment cannot be negative.").default(0),
    annualRatePercent: z
      .number()
      .finite()
      .min(0, "Interest rate cannot be negative.")
      .max(100, "Interest rate cannot exceed 100%."),
    tenureValue: z.number().finite().positive("Tenure must be greater than zero."),
    tenureUnit: z.enum(["months", "years"]).default("months"),
    currency: z
      .enum(["USD", "INR", "EUR", "GBP", "JPY", "KWD", "AED", "CAD", "AUD", "SGD"])
      .default("USD"),
    calculationMode: z.enum(["reducing-balance", "flat-rate"]).default("reducing-balance"),
    interestRateType: z.enum(["fixed", "variable"]).default("fixed"),
    rateChanges: z.array(emiRateChangeSchema).default([]),
    startDate: z.string().optional(),
    firstPaymentDate: z.string().optional(),
    processingFeeType: z.enum(["fixed", "percent"]).default("fixed"),
    processingFeeValue: z.number().finite().min(0, "Processing fee cannot be negative.").default(0),
    feeTreatment: z.enum(["upfront", "financed"]).default("upfront"),
    extraMonthlyPayment: z
      .number()
      .finite()
      .min(0, "Extra monthly payment cannot be negative.")
      .default(0),
    oneTimePrepaymentAmount: z
      .number()
      .finite()
      .min(0, "One-time prepayment cannot be negative.")
      .default(0),
    oneTimePrepaymentMonth: z.number().int().min(1).max(600).default(12),
    recurringAnnualPrepayment: z
      .number()
      .finite()
      .min(0, "Recurring annual prepayment cannot be negative.")
      .default(0),
    prepaymentStrategy: z.enum(["reduce-tenure", "reduce-emi"]).default("reduce-tenure"),
  })
  .superRefine((data, ctx) => {
    if (data.downPayment >= data.loanAmount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["downPayment"],
        message: "Down payment must be less than the loan / asset amount.",
      });
    }
    const months = data.tenureUnit === "years" ? data.tenureValue * 12 : data.tenureValue;
    if (!Number.isInteger(months) || months < 1 || months > 600) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tenureValue"],
        message: "Loan tenure must equal 1 to 600 whole months.",
      });
    }
    if (data.startDate && !parseStrictIsoDate(data.startDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["startDate"],
        message: "Enter a valid start date (YYYY-MM-DD).",
      });
    }
    if (data.firstPaymentDate && !parseStrictIsoDate(data.firstPaymentDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["firstPaymentDate"],
        message: "Enter a valid first payment date (YYYY-MM-DD).",
      });
    }
    if (data.processingFeeType === "percent" && data.processingFeeValue > 50) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["processingFeeValue"],
        message: "Percentage processing fee cannot exceed 50%.",
      });
    }
  });
