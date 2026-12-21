import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { CALCULATORS } from "@/data/calculators";
import { CONVERTER_PAIRS } from "@/data/conversions";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildItemListJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/structured-data";
import { getCardDescription, getPublishedCalculators } from "@/lib/validation/registry";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Online Unit Converters | 500tools",
  description:
    "Convert length, weight, distance, temperature, volume, time and digital storage with free online unit converters.",
  path: "/converters",
});

export default function ConvertersPage() {
  const published = getPublishedCalculators(CALCULATORS);
  const pairs = CONVERTER_PAIRS.filter((pair) =>
    published.some((item) => item.category === "unit-conversion" && item.slug === pair.slug)
  );
  return (
    <main id="main-content" className="py-5 md:py-7">
      <JsonLd
        data={buildWebPageJsonLd({
          type: "CollectionPage",
          name: "Unit Converters – Measurements & Digital Storage",
          description:
            "Convert length, weight, distance, temperature, volume, time and digital storage with free online unit converters.",
          path: "/converters",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Unit Converters", path: "/converters" },
        ])}
      />
      <JsonLd
        data={buildItemListJsonLd({
          name: "Unit Converters",
          items: pairs.map((pair) => ({
            name: pair.title,
            path: `/converters/${pair.slug}`,
          })),
        })}
      />
      <Container>
        <div className="space-y-5">
          <div className="space-y-1">
            <nav aria-label="Breadcrumb" className="text-[12px] text-[var(--color-text-secondary)]">
              <Link href="/" className="hover:text-[var(--color-primary)]">
                Home
              </Link>{" "}
              /{" "}
              <span className="font-medium text-[var(--color-text-primary)]">Unit Converters</span>
            </nav>
            <h1 className="calc-page-title">Unit Converters</h1>
            <p className="max-w-2xl text-[13.5px] text-[var(--color-text-secondary)] md:text-[14px]">
              Bidirectional unit converters using exact international standards and clear unit
              distinctions.
            </p>
          </div>

          <div className="sc-card-grid">
            {pairs.map((pair) => (
              <CalculatorCard
                key={pair.slug}
                href={`/converters/${pair.slug}`}
                title={pair.title}
                description={getCardDescription({
                  id: pair.slug,
                  shortDescription: pair.shortDescription,
                })}
                icon={pair.icon}
                iconColor={pair.iconColor}
              />
            ))}
          </div>
        </div>
      </Container>
    </main>
  );
}
