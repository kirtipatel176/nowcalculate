import type { CountryDefinition } from "@/types/calculator";

export const COUNTRIES: readonly CountryDefinition[] = [
  {
    code: "US",
    slug: "united-states",
    name: "United States",
    currencyCode: "USD",
    currencySymbol: "$",
    measurementSystem: "imperial",
    status: "draft",
  },
  {
    code: "IN",
    slug: "india",
    name: "India",
    currencyCode: "INR",
    currencySymbol: "₹",
    measurementSystem: "metric",
    status: "draft",
  },
  {
    code: "GB",
    slug: "united-kingdom",
    name: "United Kingdom",
    currencyCode: "GBP",
    currencySymbol: "£",
    measurementSystem: "mixed",
    status: "draft",
  },
  {
    code: "CA",
    slug: "canada",
    name: "Canada",
    currencyCode: "CAD",
    currencySymbol: "CA$",
    measurementSystem: "metric",
    status: "draft",
  },
  {
    code: "AU",
    slug: "australia",
    name: "Australia",
    currencyCode: "AUD",
    currencySymbol: "A$",
    measurementSystem: "metric",
    status: "draft",
  },
] as const;
