import { z } from "zod";

export const compoundInterestInputSchema = z.object({
  initialInvestment: z.number().finite().min(0, "Initial investment cannot be negative.").max(1e12),
  annualRatePercent: z
    .number()
    .finite()
    .min(-99, "Annual return cannot be less than -99%.")
    .max(200, "Annual return cannot exceed 200%."),
  durationYears: z
    .number()
    .finite()
    .min(0, "Duration cannot be negative.")
    .max(100, "Duration cannot exceed 100 years."),
  compoundingFrequency: z
    .enum(["daily", "weekly", "monthly", "quarterly", "semiannual", "annual", "continuous"])
    .default("monthly"),
  currency: z
    .enum(["USD", "INR", "EUR", "GBP", "JPY", "KWD", "AED", "CAD", "AUD", "SGD"])
    .default("USD"),
  contributionAmount: z
    .number()
    .finite()
    .min(0, "Regular contribution cannot be negative.")
    .default(0),
  contributionFrequency: z
    .enum(["monthly", "quarterly", "semiannual", "annual"])
    .default("monthly"),
  contributionTiming: z.enum(["end", "beginning"]).default("end"),
  annualContributionIncreaseType: z.enum(["percent", "fixed"]).default("percent"),
  annualContributionIncreasePercent: z
    .number()
    .finite()
    .min(0, "Annual contribution increase cannot be negative.")
    .max(100)
    .default(0),
  annualContributionIncreaseAmount: z
    .number()
    .finite()
    .min(0, "Annual contribution increase cannot be negative.")
    .default(0),
  oneTimeAdditionAmount: z
    .number()
    .finite()
    .min(0, "One-time addition cannot be negative.")
    .default(0),
  oneTimeAdditionYear: z.number().int().min(1).max(100).default(1),
  annualManagementFeePercent: z
    .number()
    .finite()
    .min(0, "Management fee cannot be negative.")
    .max(20, "Management fee cannot exceed 20%.")
    .default(0),
  inflationRatePercent: z
    .number()
    .finite()
    .min(-10, "Inflation rate cannot be below -10%.")
    .max(50, "Inflation rate cannot exceed 50%.")
    .default(0),
  annualWithdrawalAmount: z
    .number()
    .finite()
    .min(0, "Annual withdrawal cannot be negative.")
    .default(0),
  targetAmount: z.number().finite().positive("Target amount must be greater than zero.").optional(),
});
