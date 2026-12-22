import type { ToolIconId } from "@/config/icons";

export type PublicationStatus = "draft" | "review" | "published" | "archived";

export type CategorySlug =
  | "basic-calculator"
  | "finance"
  | "mathematics"
  | "health"
  | "fitness"
  | "tax"
  | "investment"
  | "education"
  | "engineering"
  | "physics"
  | "chemistry"
  | "construction"
  | "programming"
  | "unit-conversion"
  | "date-and-time"
  | "automotive"
  | "business"
  | "agriculture"
  | "electrical"
  | "solar-energy"
  | "environment"
  | "food"
  | "sports"
  | "travel"
  | "shopping"
  | "pregnancy"
  | "statistics"
  | "real-estate"
  | "manufacturing"
  | "logistics"
  | "fashion"
  | "weather"
  | "everyday";

export type PopularFilterGroup = "all" | "finance" | "math" | "health" | "everyday";

export interface CategoryDefinition {
  slug: CategorySlug;
  name: string;
  shortDescription: string;
  seoTitle?: string;
  icon: ToolIconId;
  iconColor: string;
  routePrefix: "/calculators" | "/converters";
  status: PublicationStatus;
}

export interface CalculatorDefinition {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  cardDescription?: string;
  category: CategorySlug;
  subcategory: string;
  icon: ToolIconId;
  iconColor: string;
  keywords: readonly string[];
  alternativeNames: readonly string[];
  abbreviations?: readonly string[];
  seoTitle: string;
  seoDescription: string;
  primaryKeyword?: string;
  canonicalPath?: string;
  countries: readonly string[];
  status: PublicationStatus;
  popular: boolean;
  featured?: boolean;
  isNew?: boolean;
  filterGroup?: Exclude<PopularFilterGroup, "all">;
  publishedAt: string;
  lastReviewedAt: string;
  formulaIds: readonly string[];
  relatedIds: readonly string[];
  implementationId?: string;
}

export interface CountryDefinition {
  code: string;
  slug: string;
  name: string;
  currencyCode: string;
  currencySymbol: string;
  measurementSystem: "metric" | "imperial" | "mixed";
  status: PublicationStatus;
}

export interface FormulaGuideDefinition {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  expression: string;
  variables: readonly { symbol: string; meaning: string }[];
  workedExample: string;
  assumptions: string;
  icon: ToolIconId;
  iconColor: string;
  relatedCalculatorId?: string;
  status: PublicationStatus;
}

export interface FormulaVariable {
  symbol: string;
  meaning: string;
  unit?: string;
}

export interface FormulaSpec {
  nativeMath?: boolean;
  title?: string;
  latex: string;
  variables: readonly FormulaVariable[];
  explanation: string;
  assumptions?: string;
}

export interface WorkedExampleSpec {
  title: string;
  inputsSummary: string;
  steps: readonly string[];
  answer: string;
}

export interface ReferenceTableSpec {
  id: string;
  title: string;
  caption?: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  initialRowsCount?: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ReferenceLink {
  label: string;
  source: string;
  url?: string;
  note?: string;
}

export interface ScientificModeGuide {
  title: string;
  summary: string;
}

export interface CalculatorEducationalContent {
  id: string;
  overview: string;
  howToUse: readonly string[];
  formula: FormulaSpec;
  secondaryFormula?: FormulaSpec;
  workedExamples: readonly WorkedExampleSpec[];
  resultExplanation: string;
  referenceTable?: ReferenceTableSpec;
  limitations: readonly string[];
  criticalNotice?: string;
  faqs: readonly FaqItem[];
  references: readonly ReferenceLink[];
  methodologyNote: string;
  scientificQuickGuide?: readonly ScientificModeGuide[];
  keyboardShortcuts?: readonly { keys: string; action: string }[];
}

export interface CalculationStepItem {
  label: string;
  expression: string;
}
