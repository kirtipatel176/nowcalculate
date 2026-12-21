import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { LEGAL_NAVIGATION_ITEMS } from "@/config/legal-navigation";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { getPublishedFormulas } from "@/data/formulas";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  getCalculatorHref,
  getCategoryHref,
  getCategoryCalculatorCounts,
  getPublishedCalculators,
  getPublishedCategories,
} from "@/lib/validation/registry";

export const metadata: Metadata = buildPageMetadata({
  title: "500tools Sitemap – All Calculators, Converters & Guides",
  keywords: ["500tools sitemap", "calculator directory", "unit converters", "formula guides"],
  description:
    "Browse all published calculators, unit converters, categories, formula guides, and informational pages on 500tools.",
  path: "/sitemap",
});

export default function HtmlSitemapPage() {
  const publishedCalculators = getPublishedCalculators(CALCULATORS);
  const counts = getCategoryCalculatorCounts(publishedCalculators);
  const publishedCategories = getPublishedCategories(CATEGORIES).filter(
    (category) => (counts[category.slug] ?? 0) > 0
  );
  const publishedFormulas = getPublishedFormulas();

  const standardCalculators = publishedCalculators.filter((c) => c.category !== "unit-conversion");
  const unitConverters = publishedCalculators.filter((c) => c.category === "unit-conversion");

  return (
    <InformationPageLayout
      currentId="sitemap"
      title="HTML Sitemap"
      description={`Browse all ${publishedCalculators.length} published calculators and unit converters, ${publishedCategories.length} categories, and ${publishedFormulas.length} formula guides.`}
      icon="Network"
      iconColor="#475569"
      lastUpdated="2026-12-21"
      toc={[
        { id: "main-pages", label: "Main pages" },
        { id: "categories", label: "Calculator categories" },
        { id: "calculators", label: "Published calculators" },
        { id: "converters", label: "Unit converters" },
        { id: "formulas", label: "Formulas & guides" },
        { id: "legal-pages", label: "Legal & informational" },
      ]}
      relatedIds={["about", "faq", "request-calculator", "contact"]}
    >
      <PolicySection id="main-pages" title="Main pages">
        <a
          href="/sitemap.xml"
          className="inline-flex min-h-[44px] items-center text-[var(--color-primary)] hover:underline"
        >
          View XML sitemap
        </a>
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {[
            { label: "Home", href: "/" },
            { label: "All Calculators", href: "/calculators" },
            { label: "Categories", href: "/categories" },
            { label: "Popular Calculators", href: "/popular" },
            { label: "Unit Converters", href: "/converters" },
            { label: "Formulas", href: "/formulas" },
          ].map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="inline-flex min-h-[44px] items-center text-[var(--color-primary)] hover:underline"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </PolicySection>

      <PolicySection
        id="categories"
        title={`Calculator categories (${publishedCategories.length})`}
      >
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-3">
          {publishedCategories.map((cat) => (
            <li key={cat.slug}>
              <Link
                href={getCategoryHref(cat)}
                className="inline-flex min-h-[44px] items-center text-[var(--color-primary)] hover:underline"
              >
                {cat.name}
              </Link>
              <p className="mb-3 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                {cat.shortDescription}
              </p>
            </li>
          ))}
        </ul>
      </PolicySection>

      <PolicySection
        id="calculators"
        title={`Published calculators (${standardCalculators.length})`}
      >
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {standardCalculators.map((calc) => (
            <li key={calc.id}>
              <Link
                href={getCalculatorHref(calc)}
                className="inline-flex min-h-[44px] items-center text-[var(--color-primary)] hover:underline"
              >
                {calc.name}
              </Link>
              <p className="mb-3 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                {calc.seoDescription}
              </p>
            </li>
          ))}
        </ul>
      </PolicySection>

      <PolicySection id="converters" title={`Unit converters (${unitConverters.length})`}>
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {unitConverters.map((conv) => (
            <li key={conv.id}>
              <Link
                href={getCalculatorHref(conv)}
                className="inline-flex min-h-[44px] items-center text-[var(--color-primary)] hover:underline"
              >
                {conv.name}
              </Link>
              <p className="mb-3 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                {conv.seoDescription}
              </p>
            </li>
          ))}
        </ul>
      </PolicySection>

      <PolicySection id="formulas" title={`Formulas & guides (${publishedFormulas.length})`}>
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {publishedFormulas.map((formula) => (
            <li key={formula.slug}>
              <Link
                href={`/formulas/${formula.slug}`}
                className="inline-flex min-h-[44px] items-center text-[var(--color-primary)] hover:underline"
              >
                {formula.title}
              </Link>
              <p className="mb-3 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                {formula.shortDescription}
              </p>
            </li>
          ))}
        </ul>
      </PolicySection>

      <PolicySection id="legal-pages" title="Legal & informational pages">
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {LEGAL_NAVIGATION_ITEMS.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="inline-flex min-h-[44px] items-center text-[var(--color-primary)] hover:underline"
              >
                {item.title}
              </Link>
              <p className="mb-3 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </PolicySection>
    </InformationPageLayout>
  );
}
