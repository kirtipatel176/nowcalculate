import { z } from "zod";
import { parseStrictIsoDate, periodsPerYearForFrequency } from "@/lib/calculation/date-utils";

export const loanRateChangeSchema = z.object({
  effectivePeriod: z.number().int().min(2).max(2600),
  annualRatePercent: z.number().finite().min(0).max(100),
});

export const loanInputSchema = z
  .object({
    mode: z
      .enum(["amortizing", "interest-only", "balloon", "single-payment", "flat-rate"])
      .default("amortizing"),
    solveFor: z.enum(["payment", "principal", "duration", "interest-rate"]).default("payment"),
    principal: z.number().finite().positive("Loan amount must be greater than zero.").max(1e12),
    annualRatePercent: z
      .number()
      .finite()
      .min(0, "Interest rate cannot be negative.")
      .max(100, "Interest rate cannot exceed 100%."),
    rateConvention: z.enum(["nominal", "effective"]).default("nominal"),
    durationYears: z
      .number()
      .finite()
      .positive("Duration must be greater than zero.")
      .max(50, "Duration cannot exceed 50 years."),
    paymentFrequency: z
      .enum(["weekly", "biweekly", "monthly", "quarterly", "semiannual", "annual"])
      .default("monthly"),
    compoundingPerYear: z
      .union([z.literal(1), z.literal(2), z.literal(4), z.literal(12), z.literal(365)])
      .default(12),
    targetPayment: z
      .number()
      .finite()
      .positive("Payment amount must be greater than zero.")
      .optional(),
    interestOnlyPeriods: z.number().int().min(0).default(0),
    interestOnlyAfterward: z.enum(["balloon", "amortizing"]).default("balloon"),
    balloonAmount: z.number().finite().min(0, "Final payment cannot be negative.").default(0),
    singlePaymentInterestMethod: z.enum(["compound", "simple"]).default("compound"),
    extraPaymentPerPeriod: z
      .number()
      .finite()
      .min(0, "Extra payment cannot be negative.")
      .default(0),
    oneTimeExtraPaymentAmount: z
      .number()
      .finite()
      .min(0, "One-time extra payment cannot be negative.")
      .default(0),
    oneTimeExtraPaymentPeriod: z.number().int().min(1).max(2600).default(1),
    originationFee: z.number().finite().min(0, "Origination fee cannot be negative.").default(0),
    processingFee: z.number().finite().min(0, "Processing fee cannot be negative.").default(0),
    processingFeeType: z.enum(["fixed", "percent"]).default("fixed"),
    feeTreatment: z.enum(["upfront", "financed"]).default("upfront"),
    interestRateType: z.enum(["fixed", "variable"]).default("fixed"),
    rateChanges: z.array(loanRateChangeSchema).default([]),
    startDate: z.string().optional(),
    firstPaymentDate: z.string().optional(),
    currency: z
      .enum(["USD", "INR", "EUR", "GBP", "JPY", "KWD", "AED", "CAD", "AUD", "SGD"])
      .default("USD"),
  })
  .superRefine((data, ctx) => {
    const periods = Math.round(
      data.durationYears * periodsPerYearForFrequency(data.paymentFrequency)
    );
    if (periods < 1 || periods > 2600) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["durationYears"],
        message: "Total scheduled payments must be between 1 and 2,600.",
      });
    }
    if (data.mode === "balloon" && data.balloonAmount >= data.principal) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["balloonAmount"],
        message: "Your final payment cannot exceed the supported loan balance.",
      });
    }
    if (
      (data.mode === "amortizing" ||
        (data.mode === "interest-only" && data.interestOnlyAfterward === "amortizing")) &&
      data.interestOnlyPeriods >= periods
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["interestOnlyPeriods"],
        message: "Interest-only period must be shorter than total loan duration.",
      });
    }
    if (data.solveFor !== "payment" && data.mode !== "amortizing") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["solveFor"],
        message:
          "Solving for loan amount, duration, or rate is supported with Regular equal payments.",
      });
    }
    if (data.solveFor !== "payment" && data.targetPayment === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["targetPayment"],
        message: "Enter how much you can pay each time.",
      });
    }
    if (data.processingFeeType === "percent" && data.processingFee > 50) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["processingFee"],
        message: "Percentage processing fee cannot exceed 50%.",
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
  });
