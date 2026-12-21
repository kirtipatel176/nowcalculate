import type { Metadata } from "next";
import { AboutUsSection } from "@/components/home/about-us-section";
import { BasicCalculatorSection } from "@/components/home/basic-calculator-section";
import { CalculatorCategories } from "@/components/home/calculator-categories";
import { CountryCalculators } from "@/components/home/country-calculators";
import { FaqSection } from "@/components/home/faq-section";
import { FormulaResources } from "@/components/home/formula-resources";
import { HeroSection } from "@/components/home/hero-section";
import { PopularCalculators } from "@/components/home/popular-calculators";
import { PopularConverters } from "@/components/home/popular-converters";
import { RecentlyUsedSection } from "@/components/home/recently-used-section";
import { JsonLd } from "@/components/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildOrganizationJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Online Calculators & Unit Converters – 500tools",
  description:
    "Use free calculators and unit converters for money, maths, health and study. Calculations run in your browser with no sign-up.",
  keywords: [
    "online calculators",
    "unit converters",
    "financial calculators",
    "student calculators",
  ],
  path: "/",
});

export default function HomePage() {
  return (
    <main id="main-content">
      <JsonLd data={buildOrganizationJsonLd()} />
      <HeroSection />
      <BasicCalculatorSection />
      <PopularCalculators />
      <CalculatorCategories />
      <PopularConverters />
      <RecentlyUsedSection />
      <FormulaResources />
      <FaqSection />
      <CountryCalculators />
      <AboutUsSection />
    </main>
  );
}
