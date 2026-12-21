import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { ToolIcon } from "@/components/shared/tool-icon";
import { CALCULATORS } from "@/data/calculators";
import { getFormulaBySlug, getPublishedFormulas } from "@/data/formulas";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";
import { getCalculatorHref, getPublishedCalculators } from "@/lib/validation/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedFormulas().map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getFormulaBySlug(slug);
  if (!guide) {
    return buildPageMetadata({
      title: "Formula Not Found | 500tools",
      description: "The requested formula guide could not be found.",
      path: `/formulas/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: `${guide.title} | 500tools`,
    keywords: [guide.title, `${guide.title} worked example`],
    description: guide.shortDescription,
    path: `/formulas/${guide.slug}`,
  });
}

export default async function FormulaDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getFormulaBySlug(slug);
  if (!guide) {
    notFound();
  }

  const relatedCalc = guide.relatedCalculatorId
    ? getPublishedCalculators(CALCULATORS).find((c) => c.id === guide.relatedCalculatorId)
    : undefined;

  return (
    <main id="main-content" className="py-8 md:py-10">
      <JsonLd
        data={buildWebPageJsonLd({
          name: guide.title,
          description: guide.shortDescription,
          path: `/formulas/${guide.slug}`,
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Formulas", path: "/formulas" },
          { name: guide.title, path: `/formulas/${guide.slug}` },
        ])}
      />
      <Container>
        <div className="mx-auto max-w-3xl space-y-8">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[var(--color-text-secondary)]">
            <Link href="/" className="hover:text-[var(--color-primary)]">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/formulas" className="hover:text-[var(--color-primary)]">
              Formulas
            </Link>{" "}
            / <span className="text-[var(--color-text-primary)]">{guide.title}</span>
          </nav>

          <div className="flex items-start gap-4">
            <ToolIcon icon={guide.icon} color={guide.iconColor} />
            <div className="space-y-1.5">
              <h1 className="type-h1">{guide.title}</h1>
              <p className="type-body text-[var(--color-text-secondary)]">
                {guide.shortDescription}
              </p>
            </div>
          </div>

          <section className="space-y-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <h2 className="type-h3">Equation</h2>
            <p className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-selected-bg)] p-4 font-mono text-[16px] font-semibold text-[var(--color-text-primary)]">
              {guide.expression}
            </p>
          </section>

          <section className="space-y-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <h2 className="type-h3">Variables</h2>
            <ul className="space-y-2">
              {guide.variables.map((variable) => (
                <li key={variable.symbol} className="text-[15px]">
                  <span className="font-mono font-semibold text-[var(--color-primary)]">
                    {variable.symbol}
                  </span>
                  : {variable.meaning}
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <h2 className="type-h3">Worked Example</h2>
            <p className="type-body">{guide.workedExample}</p>
            <h3 className="type-h3 pt-2">Assumptions</h3>
            <p className="type-body text-[var(--color-text-secondary)]">{guide.assumptions}</p>
          </section>

          {relatedCalc ? (
            <section className="space-y-3">
              <h2 className="type-h3">Interactive Calculator</h2>
              <CalculatorCard
                href={getCalculatorHref(relatedCalc)}
                title={relatedCalc.name}
                description={relatedCalc.shortDescription}
                icon={relatedCalc.icon}
                iconColor={relatedCalc.iconColor}
                showIndicator
              />
            </section>
          ) : null}
        </div>
      </Container>
    </main>
  );
}
