import type { CalculatorDefinition, CategoryDefinition, CategorySlug } from "@/types/calculator";

export function getPublishedCalculators(
  items: readonly CalculatorDefinition[]
): CalculatorDefinition[] {
  return items.filter((item) => item.status === "published");
}

export function getPopularPublishedCalculators(
  items: readonly CalculatorDefinition[]
): CalculatorDefinition[] {
  return items.filter((item) => item.status === "published" && item.popular);
}

export function getPublishedCategories(
  categories: readonly CategoryDefinition[]
): CategoryDefinition[] {
  return categories.filter((category) => category.status === "published");
}

export function getCategoryCalculatorCounts(
  items: readonly CalculatorDefinition[]
): Partial<Record<CategorySlug, number>> {
  const counts: Partial<Record<CategorySlug, number>> = {};
  for (const item of items) {
    if (item.status === "published") {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
  }
  return counts;
}

export function getCalculatorHref(
  item: Pick<CalculatorDefinition, "category" | "slug" | "canonicalPath">
): string {
  if (item.canonicalPath) {
    return item.canonicalPath;
  }
  if (item.category === "unit-conversion") {
    return `/converters/${item.slug}`;
  }
  return `/calculators/${item.category}/${item.slug}`;
}

export function getCategoryHref(
  category: Pick<CategoryDefinition, "routePrefix" | "slug">
): string {
  if (category.routePrefix === "/converters") {
    return "/converters";
  }
  return `/calculators/${category.slug}`;
}

const COMPACT_CARD_DESCRIPTIONS: Record<string, string> = {
  "basic-calculator": "Everyday calculations",
  "scientific-calculator": "Advanced mathematics",
  "age-calculator": "Calculate exact age",
  "percentage-calculator": "Percentages and changes",
  "bmi-calculator": "Check body mass index",
  "emi-calculator": "Monthly loan payments",
  "loan-calculator": "Payments and interest",
  "compound-interest-calculator": "Estimate investment growth",
  "calorie-calculator": "Daily calorie needs",
  "discount-calculator": "Price and savings",
  "date-calculator": "Calculate date differences",
  "gpa-calculator": "Calculate weighted GPA",
  "kg-to-lbs": "Convert weight units",
  "cm-to-inches": "Convert length units",
  "celsius-to-fahrenheit": "Convert temperature scales",
  "feet-to-meters": "Convert length units",
  "liters-to-gallons": "Convert liquid volume",
  "km-to-miles": "Convert distance units",
  "mb-to-gb": "Convert data storage",
  "hours-to-minutes": "Convert time units",
  "mortgage-calculator": "Home loan & PITI",
  "ratio-calculator": "Simplify & solve ratios",
  "volume-calculator": "3D shape volumes",
  "grade-calculator": "Weighted & final grades",
  "car-loan-calculator": "Auto payment & tax",
  "sip-calculator": "Monthly SIP wealth",
  "bmr-calculator": "Resting energy & BMR",
  "square-footage-calculator": "Floor area & waste",
  "fraction-calculator": "Exact rational math",
  "hours-calculator": "Work shifts & timecard",
  "body-fat-calculator": "U.S. Navy body fat %",
  "pregnancy-due-date-calculator": "Due date & trimester",
  "rd-calculator": "Recurring deposit growth",
  "income-tax-calculator": "India New & Old slabs",
  "salary-calculator": "Gross & take-home pay",
  "time-duration-calculator": "Elapsed time HH:MM:SS",
  "average-calculator": "Mean, median & mode",
  "standard-deviation-calculator": "Variance & spread",
  "fd-calculator": "Fixed deposit maturity",
  "gst-calculator": "Add or remove GST",
  "ideal-weight-calculator": "Clinical weight formulas",
  "tip-calculator": "Tip & bill splitting",
  "simple-interest-calculator": "Linear interest math",
  "cgpa-calculator": "Semester SGPA to CGPA",
  "area-calculator": "2D surface geometry",
  "concrete-calculator": "Cubic yards & bags",
  "fuel-cost-calculator": "Trip fuel & mileage",
  "profit-margin-calculator": "Margin vs markup",
  "roi-calculator": "Return on investment",
  "cagr-calculator": "Annualized growth rate",
};

export function getCardDescription(
  calc: Pick<CalculatorDefinition, "id" | "cardDescription" | "shortDescription">
): string {
  return calc.cardDescription ?? COMPACT_CARD_DESCRIPTIONS[calc.id] ?? calc.shortDescription;
}
