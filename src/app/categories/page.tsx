import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { CategoryCard } from "@/components/shared/category-card";
import { Container } from "@/components/shared/container";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";
import {
  getCategoryCalculatorCounts,
  getCategoryHref,
  getPublishedCategories,
} from "@/lib/validation/registry";

export const metadata: Metadata = buildPageMetadata({
  title: "Online Tool Categories – Browse All Tools | 500tools",
  description:
    "Find calculators and converters by category, including finance, mathematics, health, education, construction and everyday utilities.",
  path: "/categories",
});

export default function CategoriesPage() {
  const counts = getCategoryCalculatorCounts(CALCULATORS);
  const published = getPublishedCategories(CATEGORIES).filter(
    (category) => (counts[category.slug] ?? 0) > 0
  );

  return (
    <main id="main-content" className="py-5 md:py-7">
      <JsonLd
        data={buildWebPageJsonLd({
          type: "CollectionPage",
          name: "Online Tool Categories – Browse All Tools",
          description:
            "Find calculators and converters by category, including finance, mathematics, health, education, construction and everyday utilities.",
          path: "/categories",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Categories", path: "/categories" },
        ])}
      />
      <Container>
        <div className="space-y-5">
          <div className="space-y-1">
            <nav aria-label="Breadcrumb" className="text-[12px] text-[var(--color-text-secondary)]">
              <Link href="/" className="hover:text-[var(--color-primary)]">
                Home
              </Link>{" "}
              / <span className="font-medium text-[var(--color-text-primary)]">Categories</span>
            </nav>
            <h1 className="calc-page-title">Calculator Categories</h1>
            <p className="max-w-2xl text-[13.5px] text-[var(--color-text-secondary)] md:text-[14px]">
              Explore {published.length} active calculator categories with verified browser-based
              tools.
            </p>
          </div>

          <div className="sc-card-grid">
            {published.map((category) => {
              const count = counts[category.slug] ?? 0;
              return (
                <CategoryCard
                  key={category.slug}
                  href={getCategoryHref(category)}
                  title={category.name}
                  description={category.shortDescription}
                  icon={category.icon}
                  iconColor={category.iconColor}
                  toolCountLabel={`${count} ${count === 1 ? "tool" : "tools"}`}
                />
              );
            })}
          </div>
        </div>
      </Container>
    </main>
  );
}
