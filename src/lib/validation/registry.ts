import { z } from "zod";
import { TOOL_ICON_IDS } from "@/config/icons";
import type { CalculatorDefinition, CategoryDefinition, CategorySlug } from "@/types/calculator";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const PublicationStatusSchema = z.enum(["draft", "review", "published", "archived"]);

export const CategorySlugSchema = z.enum([
  "basic-calculator",
  "finance",
  "mathematics",
  "health",
  "fitness",
  "tax",
  "investment",
  "education",
  "engineering",
  "physics",
  "chemistry",
  "construction",
  "programming",
  "unit-conversion",
  "date-and-time",
  "automotive",
  "business",
  "agriculture",
  "electrical",
  "solar-energy",
  "environment",
  "food",
  "sports",
  "travel",
  "shopping",
  "pregnancy",
  "statistics",
  "real-estate",
  "manufacturing",
  "logistics",
  "fashion",
  "weather",
  "everyday",
]);

export const CalculatorDefinitionSchema = z.object({
  id: z.string().min(2).max(80).regex(SLUG_REGEX),
  slug: z.string().min(2).max(100).regex(SLUG_REGEX),
  name: z.string().min(2).max(100),
  shortDescription: z.string().min(10).max(180),
  cardDescription: z.string().min(4).max(60).optional(),
  category: CategorySlugSchema,
  subcategory: z.string().min(2).max(60),
  icon: z.enum(TOOL_ICON_IDS),
  iconColor: z.string().regex(HEX_COLOR_REGEX),
  keywords: z.array(z.string().min(1)).min(1),
  alternativeNames: z.array(z.string().min(1)),
  abbreviations: z.array(z.string().min(1)).optional(),
  seoTitle: z.string().min(10).max(120),
  seoDescription: z.string().min(20).max(200),
  primaryKeyword: z.string().min(2).max(100).optional(),
  canonicalPath: z.string().startsWith("/").optional(),
  countries: z.array(z.string().min(2)).min(1),
  status: PublicationStatusSchema,
  popular: z.boolean(),
  featured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  filterGroup: z.enum(["finance", "math", "health", "everyday"]).optional(),
  publishedAt: z.string().regex(ISO_DATE_REGEX),
  lastReviewedAt: z.string().regex(ISO_DATE_REGEX),
  formulaIds: z.array(z.string().min(1)),
  relatedIds: z.array(z.string().min(1)),
  implementationId: z.string().min(2).optional(),
});

export interface RegistryValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateCalculatorRegistry(
  items: readonly CalculatorDefinition[],
  categories?: readonly CategoryDefinition[]
): RegistryValidationResult {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const seenRouteSlugs = new Set<string>();
  const validCategories = categories ? new Set(categories.map((c) => c.slug)) : null;

  for (const item of items) {
    const parsed = CalculatorDefinitionSchema.safeParse(item);
    if (!parsed.success) {
      errors.push(
        `Invalid calculator "${item.id || "unknown"}": ${parsed.error.issues[0]?.message}`
      );
      continue;
    }

    if (seenIds.has(item.id)) {
      errors.push(`Duplicate calculator id: "${item.id}"`);
    }
    seenIds.add(item.id);

    const routeKey = `${item.category}/${item.slug}`;
    if (seenRouteSlugs.has(routeKey)) {
      errors.push(`Duplicate calculator slug in category: "${routeKey}"`);
    }
    seenRouteSlugs.add(routeKey);

    if (validCategories && !validCategories.has(item.category)) {
      errors.push(`Unknown category "${item.category}" on calculator "${item.id}"`);
    }
  }

  for (const item of items) {
    for (const relatedId of item.relatedIds) {
      if (!seenIds.has(relatedId)) {
        errors.push(`Broken relatedId "${relatedId}" referenced by "${item.id}"`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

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
