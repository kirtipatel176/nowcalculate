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

import type { CalculatorDefinition } from "@/types/calculator";
export function toolMetadata(calc: CalculatorDefinition) {
  return buildPageMetadata({
    title: calc.seoTitle,
    keywords: [calc.primaryKeyword ?? calc.name, ...calc.keywords],
    description: calc.seoDescription,
    path: getCalculatorHref(calc),
  });
}

export function ToolDetail({ calc }: { calc: CalculatorDefinition }) {
  const published = getPublishedCalculators(CALCULATORS);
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
