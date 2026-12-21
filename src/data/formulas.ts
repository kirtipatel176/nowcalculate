import type { FormulaGuideDefinition } from "@/types/calculator";

export const FORMULA_GUIDES: readonly FormulaGuideDefinition[] = [
  {
    id: "percentage-formula",
    slug: "percentage-formula",
    title: "Percentage Formula",
    shortDescription: "Compute part-to-whole ratios, percentage of a value, and percentage change.",
    expression: "Percentage = (Part ÷ Whole) × 100",
    variables: [
      { symbol: "Part", meaning: "The subset or measured portion of the total." },
      { symbol: "Whole", meaning: "The complete reference quantity (must be non-zero)." },
    ],
    workedExample: "If 45 out of 60 questions are correct: (45 ÷ 60) × 100 = 75%.",
    assumptions: "Whole cannot be 0. Percentage change compares (New − Old) ÷ |Old| × 100.",
    icon: "percent",
    iconColor: "#7C3AED",
    relatedCalculatorId: "percentage-calculator",
    status: "published",
  },
  {
    id: "emi-formula",
    slug: "emi-formula",
    title: "EMI Formula",
    shortDescription: "Calculate monthly loan payments from the principal, interest rate and term using the reducing-balance EMI formula.",
    expression: "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)",
    variables: [
      { symbol: "P", meaning: "Principal loan amount." },
      { symbol: "r", meaning: "Monthly interest rate (Annual Rate ÷ 12 ÷ 100)." },
      { symbol: "n", meaning: "Total number of monthly installments." },
    ],
    workedExample:
      "For P = 100,000, annual rate = 12% (r = 0.01), and n = 12 months: EMI = 8,884.88.",
    assumptions:
      "Assumes fixed interest rate and equal monthly compounding periods; when r = 0, EMI = P ÷ n.",
    icon: "wallet",
    iconColor: "#2563EB",
    relatedCalculatorId: "emi-calculator",
    status: "published",
  },
  {
    id: "compound-interest-formula",
    slug: "compound-interest-formula",
    title: "Compound Interest Formula",
    shortDescription: "See how the interest rate, time and compounding frequency affect the future value of a deposit.",
    expression: "A = P × (1 + r ÷ n)^(n × t)",
    variables: [
      { symbol: "A", meaning: "Final future value including principal and interest." },
      { symbol: "P", meaning: "Initial principal deposit." },
      { symbol: "r", meaning: "Annual nominal interest rate in decimal form." },
      { symbol: "n", meaning: "Compounding periods per year (e.g. 12 for monthly)." },
      { symbol: "t", meaning: "Time duration in years." },
    ],
    workedExample:
      "For P = 10,000 at 6% (r = 0.06) compounded monthly (n = 12) for 5 years: A = 13,488.50.",
    assumptions: "Assumes constant nominal annual rate and no intermediate fees or taxes.",
    icon: "chart-line",
    iconColor: "#15803D",
    relatedCalculatorId: "compound-interest-calculator",
    status: "published",
  },
  {
    id: "bmi-formula",
    slug: "bmi-formula",
    title: "BMI Formula",
    shortDescription: "Learn how to calculate adult body mass index from height and weight, with a worked example in kilograms and metres.",
    expression: "BMI = weight (kg) ÷ height (m)²",
    variables: [
      { symbol: "weight", meaning: "Body mass in kilograms (or lbs × 703 ÷ inches²)." },
      { symbol: "height", meaning: "Standing height in meters (must be greater than 0)." },
    ],
    workedExample: "For weight = 70 kg and height = 1.75 m: 70 ÷ (1.75 × 1.75) = 22.86.",
    assumptions:
      "Standard adult screening index (WHO reference bands); does not directly measure body fat percentage or muscle mass.",
    icon: "heart-pulse",
    iconColor: "#DC2626",
    relatedCalculatorId: "bmi-calculator",
    status: "published",
  },
  {
    id: "simple-interest-formula",
    slug: "simple-interest-formula",
    title: "Simple Interest Formula",
    shortDescription: "Calculate simple interest from the original principal, annual rate and time, with a three-year example.",
    expression: "I = P × r × t",
    variables: [
      { symbol: "I", meaning: "Total simple interest accrued." },
      { symbol: "P", meaning: "Initial principal amount." },
      { symbol: "r", meaning: "Annual interest rate in decimal form." },
      { symbol: "t", meaning: "Time period in years." },
    ],
    workedExample: "For P = 5,000 at 5% (r = 0.05) for 3 years: I = 5,000 × 0.05 × 3 = 750.",
    assumptions: "Interest does not compound on prior interest.",
    icon: "wallet",
    iconColor: "#2563EB",
    relatedCalculatorId: "simple-interest-calculator",
    status: "published",
  },
  {
    id: "speed-distance-time-formula",
    slug: "speed-distance-time-formula",
    title: "Speed, Distance, and Time Formula",
    shortDescription:
      "Core kinematic relationship between average speed, distance, and elapsed time.",
    expression: "Speed = Distance ÷ Time",
    variables: [
      { symbol: "Speed", meaning: "Average rate of travel (e.g., km/h or m/s)." },
      { symbol: "Distance", meaning: "Total path length traveled." },
      { symbol: "Time", meaning: "Elapsed travel duration (must be non-zero)." },
    ],
    workedExample: "Traveling 180 km in 2.5 hours gives an average speed of 180 ÷ 2.5 = 72 km/h.",
    assumptions:
      "Represents average scalar speed over the measured interval with consistent units.",
    icon: "arrow-left-right",
    iconColor: "#0E7490",
    relatedCalculatorId: "pace-calculator",
    status: "published",
  },
] as const;

export function getPublishedFormulas(): FormulaGuideDefinition[] {
  return FORMULA_GUIDES.filter((guide) => guide.status === "published");
}

export function getFormulaBySlug(slug: string): FormulaGuideDefinition | undefined {
  return FORMULA_GUIDES.find((guide) => guide.slug === slug && guide.status === "published");
}
