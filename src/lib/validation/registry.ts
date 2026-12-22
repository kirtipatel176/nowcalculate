import { z } from "zod";
import { TOOL_ICON_IDS } from "@/config/icons";
import type { CalculatorDefinition, CategoryDefinition } from "@/types/calculator";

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

export * from "../published-tools";
