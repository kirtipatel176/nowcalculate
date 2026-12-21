import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalculatorPageLayout } from "@/components/calculators/calculator-page-layout";
import { UnitConverterWidget } from "@/components/calculators/unit-converter-widget";
import { JsonLd } from "@/components/seo/json-ld";
import { getCalculatorEducation } from "@/data/calculator-education";
import { CALCULATORS } from "@/data/calculators";
import { getConverterBySlug } from "@/data/conversions";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildCalculatorJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/structured-data";
import { getPublishedCalculators } from "@/lib/validation/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedCalculators(CALCULATORS)
    .filter((item) => item.category === "unit-conversion" && getConverterBySlug(item.slug))
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pair = getConverterBySlug(slug);
  if (!pair) {
    return buildPageMetadata({
      title: "Converter Not Found | 500tools",
      description: "The requested unit converter could not be found.",
      path: `/converters/${slug}`,
      noIndex: true,
    });
  }
  const converterRecord = getPublishedCalculators(CALCULATORS).find(
    (item) => item.category === "unit-conversion" && item.slug === pair.slug
  );
  if (!converterRecord) notFound();
  return buildPageMetadata({
    title: converterRecord.seoTitle,
    keywords: [converterRecord.primaryKeyword ?? converterRecord.name, ...converterRecord.keywords],
    description: converterRecord.seoDescription,
    path: `/converters/${pair.slug}`,
  });
}

export default async function ConverterDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pair = getConverterBySlug(slug);
  if (!pair) {
    notFound();
  }

  const published = getPublishedCalculators(CALCULATORS);
  const converterRecord = published.find(
    (item) => item.category === "unit-conversion" && item.slug === pair.slug
  );
  if (!converterRecord) notFound();
  const related = published
    .filter((item) => item.category === "unit-conversion" && item.slug !== pair.slug)
    .slice(0, 4);
  const education = getCalculatorEducation(pair.slug);
  const path = `/converters/${pair.slug}`;
  const seoTitle = converterRecord.seoTitle;
  const seoDescription = converterRecord.seoDescription;

  return (
    <>
      <JsonLd
        data={buildWebPageJsonLd({
          name: seoTitle,
          description: seoDescription,
          path,
          dateModified: converterRecord.lastReviewedAt,
        })}
      />
      <JsonLd
        data={buildCalculatorJsonLd({
          name: `${pair.title} Converter`,
          description: seoDescription,
          path,
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Converters", path: "/converters" },
          { name: pair.title, path },
        ])}
      />

      <CalculatorPageLayout
        calculatorId={pair.slug}
        name={pair.title}
        shortDescription={pair.shortDescription}
        icon={pair.icon}
        iconColor={pair.iconColor}
        categoryName="Converters"
        categoryHref="/converters"
        lastReviewedAt={converterRecord.lastReviewedAt}
        education={education}
        relatedCalculators={related}
        workspace={<UnitConverterWidget pair={pair} criticalNotice={education?.criticalNotice} />}
      />
    </>
  );
}
