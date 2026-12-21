import { CALCULATORS } from "@/data/calculators";
import { getCalculatorHref, getPublishedCalculators } from "@/lib/validation/registry";
import type { CalculatorDefinition } from "@/types/calculator";

export const SEARCH_CONFIG = {
  maxAutocompleteResults: 8,
  maxDefaultSuggestions: 6,
  debounceMs: 80,
  fuseThreshold: 0.35,
  minMatchCharLength: 2,
} as const;

export interface PopularSearchTarget {
  id: string;
  label: string;
  query: string;
}

export interface AvailablePopularSearch {
  id: string;
  label: string;
  href: string;
  query: string;
}

export const POPULAR_SEARCH_TARGETS: readonly PopularSearchTarget[] = [
  { id: "age-calculator", label: "Age", query: "Age" },
  { id: "percentage-calculator", label: "Percentage", query: "Percentage" },
  { id: "bmi-calculator", label: "BMI", query: "BMI" },
  { id: "emi-calculator", label: "EMI", query: "EMI" },
  { id: "attendance-calculator", label: "Attendance", query: "Attendance" },
  { id: "cgpa-calculator", label: "CGPA", query: "CGPA" },
  { id: "scientific-calculator", label: "Scientific", query: "Scientific" },
] as const;

export const CALCULATOR_SYNONYMS: Record<
  string,
  { synonyms: readonly string[]; abbreviations: readonly string[] }
> = {
  "emi-calculator": {
    synonyms: ["monthly loan payment", "loan installment", "equated monthly installment"],
    abbreviations: ["EMI"],
  },
  "bmi-calculator": {
    synonyms: ["body mass index", "weight to height ratio"],
    abbreviations: ["BMI"],
  },
  "age-calculator": {
    synonyms: ["birthday", "date of birth", "how old"],
    abbreviations: ["DOB"],
  },
  "percentage-calculator": {
    synonyms: ["percent", "percent change", "percentage difference"],
    abbreviations: ["%"],
  },
  "compound-interest-calculator": {
    synonyms: ["compound growth", "compounding interest", "investment growth"],
    abbreviations: ["APY", "CAGR"],
  },
  "kg-to-lbs": {
    synonyms: ["weight converter", "mass converter", "kilograms to pounds", "kg to lbs"],
    abbreviations: ["kg", "lbs", "lb"],
  },
  "weight-converter": {
    synonyms: ["kg to lbs", "kilograms to pounds", "mass converter", "pounds to kg"],
    abbreviations: ["kg", "lbs", "lb"],
  },
  "mortgage-calculator": {
    synonyms: ["home loan", "house loan", "monthly mortgage payment"],
    abbreviations: ["APR", "PITI"],
  },
  "date-calculator": {
    synonyms: ["days between dates", "date difference", "day counter"],
    abbreviations: ["DOB"],
  },
  "scientific-calculator": {
    synonyms: ["trigonometry", "logarithm", "scientific math"],
    abbreviations: ["sci"],
  },
  "discount-calculator": {
    synonyms: ["sale price", "percent off", "price discount"],
    abbreviations: ["% off"],
  },
};

export function getAvailablePopularSearches(
  calculators: readonly CalculatorDefinition[] = CALCULATORS
): AvailablePopularSearch[] {
  const published = getPublishedCalculators(calculators);
  const byId = new Map(published.map((calc) => [calc.id, calc]));

  const available: AvailablePopularSearch[] = [];
  for (const target of POPULAR_SEARCH_TARGETS) {
    const calc = byId.get(target.id);
    if (calc) {
      available.push({
        id: calc.id,
        label: target.label,
        href: getCalculatorHref(calc),
        query: target.query,
      });
    }
  }
  return available;
}
