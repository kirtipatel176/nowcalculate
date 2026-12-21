import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalculatorPageLayout } from "@/components/calculators/calculator-page-layout";
import { CalculatorRenderer } from "@/components/calculators/calculator-renderer";
import { JsonLd } from "@/components/seo/json-ld";
import { getCalculatorEducation } from "@/data/calculator-education";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildCalculatorJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/structured-data";
import { getCalculatorHref, getPublishedCalculators } from "@/lib/validation/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedCalculators(CALCULATORS)
    .filter((calc) => calc.category !== "unit-conversion")
    .map((calc) => ({
      category: calc.category,
      slug: calc.slug,
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const calc = getPublishedCalculators(CALCULATORS).find(
    (item) => item.category === category && item.slug === slug
  );

  if (!calc) {
    return buildPageMetadata({
      title: "Calculator Not Found | 500tools",
      description: "The requested calculator could not be found.",
      path: `/calculators/${category}/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: calc.seoTitle,
    keywords: [calc.primaryKeyword ?? calc.name, ...calc.keywords],
    description: calc.seoDescription,
    path: getCalculatorHref(calc),
  });
}

export default async function CalculatorDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const published = getPublishedCalculators(CALCULATORS);
  const calc = published.find((item) => item.category === category && item.slug === slug);

  if (!calc) {
    notFound();
  }

  const categoryDef = CATEGORIES.find((c) => c.slug === calc.category);
  const related = published.filter((item) => calc.relatedIds.includes(item.id)).slice(0, 6);
  const education = getCalculatorEducation(calc.id);
  const path = getCalculatorHref(calc);

  return (
    <>
      <JsonLd
        data={buildWebPageJsonLd({
          name: calc.seoTitle,
          description: calc.seoDescription,
          path,
          dateModified: calc.lastReviewedAt,
        })}
      />
      <JsonLd
        data={buildCalculatorJsonLd({
          name: calc.name,
          description: calc.seoDescription,
          path,
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: categoryDef?.name ?? calc.category, path: `/calculators/${calc.category}` },
          { name: calc.name, path },
        ])}
      />

      <CalculatorPageLayout
        calculatorId={calc.id}
        name={calc.name}
        shortDescription={calc.shortDescription}
        icon={calc.icon}
        iconColor={calc.iconColor}
        categoryName={categoryDef?.name ?? calc.category}
        categoryHref={`/calculators/${calc.category}`}
        lastReviewedAt={calc.lastReviewedAt}
        education={education}
        relatedCalculators={related}
        workspace={
          <CalculatorRenderer
            implementationId={calc.implementationId}
            criticalNotice={education?.criticalNotice}
          />
        }
      />
    </>
  );
}
