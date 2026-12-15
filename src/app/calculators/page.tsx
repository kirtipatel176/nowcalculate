import type { Metadata } from "next";
import Link from "next/link";
import { CalculatorDirectory } from "@/components/directory/calculator-directory";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/shared/container";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";
import { getPublishedCalculators } from "@/lib/validation/registry";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Online Calculators for Everyday Use | 500tools",
  description:
    "Explore online calculators for mathematics, finance, health, fitness, education, dates, construction and everyday calculations.",
  path: "/calculators",
});

export default function AllCalculatorsPage() {
  const published = getPublishedCalculators(CALCULATORS);

  return (
    <main id="main-content" className="py-5 md:py-7">
      <JsonLd
        data={buildWebPageJsonLd({
          type: "CollectionPage",
          name: "Free Online Calculators for Everyday Use",
          description:
            "Explore online calculators for mathematics, finance, health, fitness, education, dates, construction and everyday calculations.",
          path: "/calculators",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "All Calculators", path: "/calculators" },
        ])}
      />
      <Container>
        <div className="space-y-4 md:space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="space-y-1">
              <nav
                aria-label="Breadcrumb"
                className="text-[12px] text-[var(--color-text-secondary)]"
              >
                <Link href="/" className="hover:text-[var(--color-primary)]">
                  Home
                </Link>{" "}
                /{" "}
                <span className="font-medium text-[var(--color-text-primary)]">
                  All Calculators
                </span>
              </nav>
              <h1 className="calc-page-title">All Calculators</h1>
              <p className="text-[13.5px] text-[var(--color-text-secondary)] md:text-[14px]">
                Explore {published.length} published browser-local calculators and unit converters.
              </p>
            </div>
            <Link
              href="/categories"
              className="inline-flex min-h-[44px] items-center rounded-[8px] px-2 text-[13.5px] font-medium text-[var(--color-primary)] hover:underline"
            >
              Browse by Category
            </Link>
          </div>

          <section id="alphabetical" aria-label="Calculator directory">
            <CalculatorDirectory
              calculators={published}
              categories={CATEGORIES}
              showSidebar
              pageSize={48}
            />
          </section>
        </div>
      </Container>
    </main>
  );
}
