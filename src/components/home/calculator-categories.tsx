import Link from "next/link";
import { CategoryCard } from "@/components/shared/category-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import {
  getCategoryCalculatorCounts,
  getCategoryHref,
  getPublishedCategories,
} from "@/lib/validation/registry";
import type { CalculatorDefinition, CategoryDefinition } from "@/types/calculator";

interface CalculatorCategoriesProps {
  categories?: readonly CategoryDefinition[];
  calculators?: readonly CalculatorDefinition[];
}

export function CalculatorCategories({
  categories = CATEGORIES,
  calculators = CALCULATORS,
}: CalculatorCategoriesProps) {
  const counts = getCategoryCalculatorCounts(calculators);
  const published = getPublishedCategories(categories).filter(
    (category) => (counts[category.slug] ?? 0) > 0
  );

  if (published.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="categories-heading" className="py-4 md:py-5">
      <Container>
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <SectionHeading
              id="categories-heading"
              title="Browse calculators by category"
              description="Explore curated tool collections."
            />
            <Link
              href="/categories"
              className="inline-flex min-h-[44px] items-center rounded-[8px] px-2 text-[13.5px] font-medium text-[var(--color-primary)] hover:underline"
            >
              View All Categories
            </Link>
          </div>

          <div className="sc-card-grid">
            {published.slice(0, 18).map((category) => {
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
    </section>
  );
}
