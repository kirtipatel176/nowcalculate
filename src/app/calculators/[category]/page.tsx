import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalculatorDirectory } from "@/components/directory/calculator-directory";
import { JsonLd } from "@/components/seo/json-ld";
import { CategoryCard } from "@/components/shared/category-card";
import { Container } from "@/components/shared/container";
import { ToolIcon } from "@/components/shared/tool-icon";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildItemListJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/structured-data";
import {
  getCalculatorHref,
  getCategoryCalculatorCounts,
  getCategoryHref,
  getPublishedCalculators,
  getPublishedCategories,
} from "@/lib/validation/registry";
import type { CalculatorDefinition, CategoryDefinition } from "@/types/calculator";

export const dynamicParams = false;

function buildCategoryMetaDescription(
  category: CategoryDefinition,
  tools: readonly CalculatorDefinition[]
): string {
  const names = tools.map((tool) => tool.name);
  if (names.length === 0) {
    return category.shortDescription;
  }
  const selected: string[] = [];
  for (const name of names.slice(0, 3)) {
    const candidate = [...selected, name].join(", ");
    if (candidate.length > 78 && selected.length > 0) break;
    selected.push(name);
  }
  const remaining = names.length - selected.length;
  const suffix = remaining > 0 ? `, and ${remaining} more` : "";
  return `Use free online ${category.name.toLowerCase()} tools including ${selected.join(", ")}${suffix}. Fast, browser-based calculations.`;
}

export function generateStaticParams() {
  const counts = getCategoryCalculatorCounts(getPublishedCalculators(CALCULATORS));
  return getPublishedCategories(CATEGORIES)
    .filter((cat) => cat.routePrefix === "/calculators" && (counts[cat.slug] ?? 0) > 0)
    .map((cat) => ({ category: cat.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getPublishedCategories(CATEGORIES).find((c) => c.slug === slug);
  const tools = getPublishedCalculators(CALCULATORS).filter((calc) => calc.category === slug);
  if (!category || tools.length === 0) {
    return buildPageMetadata({
      title: "Category Not Found | 500tools",
      description: "The requested calculator category could not be found.",
      path: `/calculators/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: category.seoTitle ?? `${category.name} Calculators`,
    description: buildCategoryMetaDescription(category, tools),
    keywords: [
      category.seoTitle?.split(" – ")[0] ?? category.name,
      ...tools.map((tool) => tool.name),
    ],
    path: `/calculators/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const publishedCategories = getPublishedCategories(CATEGORIES);
  const category = publishedCategories.find((c) => c.slug === slug);
  const publishedTools = getPublishedCalculators(CALCULATORS);
  const tools = publishedTools.filter((calc) => calc.category === slug);
  if (!category || tools.length === 0) {
    notFound();
  }

  const counts = getCategoryCalculatorCounts(publishedTools);
  const relatedCategories = publishedCategories
    .filter((c) => c.slug !== category.slug && (counts[c.slug] ?? 0) > 0)
    .slice(0, 6);
  const pageTitle = category.seoTitle ?? `${category.name} Calculators`;
  const pageDescription = buildCategoryMetaDescription(category, tools);
  const path = `/calculators/${category.slug}`;

  return (
    <main id="main-content" className="py-5 md:py-7">
      <JsonLd
        data={buildWebPageJsonLd({
          type: "CollectionPage",
          name: pageTitle,
          description: pageDescription,
          path,
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Categories", path: "/categories" },
          { name: category.name, path },
        ])}
      />
      <JsonLd
        data={buildItemListJsonLd({
          name: `${category.name} Tools`,
          items: tools.map((tool) => ({
            name: tool.name,
            path: getCalculatorHref(tool),
          })),
        })}
      />
      <Container>
        <div className="space-y-5">
          <nav aria-label="Breadcrumb" className="text-[12px] text-[var(--color-text-secondary)]">
            <Link href="/" className="hover:text-[var(--color-primary)]">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/categories" className="hover:text-[var(--color-primary)]">
              Categories
            </Link>{" "}
            / <span className="font-medium text-[var(--color-text-primary)]">{category.name}</span>
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ToolIcon icon={category.icon} color={category.iconColor} size="feature" />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="calc-page-title">
                    {category.slug === "everyday"
                      ? category.name
                      : category.slug === "basic-calculator"
                        ? "Basic Arithmetic Calculators"
                        : `${category.name} Calculators`}
                  </h1>
                  <span className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-[12px] font-medium text-[var(--color-text-secondary)] tabular-nums">
                    {tools.length} {tools.length === 1 ? "tool" : "tools"}
                  </span>
                </div>
                <p className="max-w-2xl text-[13.5px] text-[var(--color-text-secondary)] md:text-[14px]">
                  {category.shortDescription}
                </p>
              </div>
            </div>
          </div>

          <CalculatorDirectory calculators={tools} pageSize={48} showSidebar={false} />

          {relatedCategories.length > 0 ? (
            <section aria-labelledby="related-categories-heading" className="space-y-3 pt-2">
              <h2 id="related-categories-heading" className="type-h3">
                Explore Other Categories
              </h2>
              <div className="sc-card-grid">
                {relatedCategories.map((rel) => {
                  const cnt = counts[rel.slug] ?? 0;
                  return (
                    <CategoryCard
                      key={rel.slug}
                      href={getCategoryHref(rel)}
                      title={rel.name}
                      description={rel.shortDescription}
                      icon={rel.icon}
                      iconColor={rel.iconColor}
                      toolCountLabel={`${cnt} ${cnt === 1 ? "tool" : "tools"}`}
                    />
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>
      </Container>
    </main>
  );
}
