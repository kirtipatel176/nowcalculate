import Link from "next/link";
import type { ReactNode } from "react";
import {
  CalculatorContentNav,
  type ContentNavItem,
} from "@/components/calculators/calculator-content-nav";
import { CalculatorFaq } from "@/components/calculators/calculator-faq";
import { CalculatorFormula } from "@/components/calculators/calculator-formula";
import { CalculatorInstructions } from "@/components/calculators/calculator-instructions";
import { CalculatorLimitations } from "@/components/calculators/calculator-limitations";
import { CalculatorOverview } from "@/components/calculators/calculator-overview";
import { CalculatorReferences } from "@/components/calculators/calculator-references";
import { FavoriteButton } from "@/components/calculators/favorite-button";
import { RecordVisit } from "@/components/calculators/record-visit";
import { ReferenceTable } from "@/components/calculators/reference-table";
import { RelatedCalculators } from "@/components/calculators/related-calculators";
import { ResultExplanation } from "@/components/calculators/result-explanation";
import { WorkedExample } from "@/components/calculators/worked-example";
import { Container } from "@/components/shared/container";
import { ToolIcon } from "@/components/shared/tool-icon";
import type { ToolIconId } from "@/config/icons";
import type { CalculatorDefinition, CalculatorEducationalContent } from "@/types/calculator";

interface CalculatorPageLayoutProps {
  calculatorId: string;
  name: string;
  shortDescription: string;
  icon: ToolIconId;
  iconColor: string;
  categoryName: string;
  categoryHref: string;
  lastReviewedAt?: string;
  education?: CalculatorEducationalContent;
  relatedCalculators: readonly CalculatorDefinition[];
  workspace: ReactNode;
}

export function CalculatorPageLayout({
  calculatorId,
  name,
  shortDescription,
  icon,
  iconColor,
  categoryName,
  categoryHref,
  lastReviewedAt,
  education,
  relatedCalculators,
  workspace,
}: CalculatorPageLayoutProps) {
  const navItems: ContentNavItem[] = [];
  if (education) {
    navItems.push({ id: "overview", label: "Overview" });
    navItems.push({ id: "formula", label: "Formula" });
    if (education.workedExamples.length > 0) {
      navItems.push({ id: "examples", label: "Examples" });
    }
    if (education.referenceTable) {
      navItems.push({ id: "reference", label: "Reference" });
    }
    if (education.faqs.length > 0) {
      navItems.push({ id: "faq", label: "FAQ" });
    }
  }

  return (
    <main id="main-content" className="py-3 md:py-5">
      <RecordVisit calculatorId={calculatorId} />

      <Container className="max-w-[1200px]">
        <div className="space-y-3 md:space-y-4">
          {/* Compact Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[12px] text-[var(--color-text-secondary)]"
          >
            <Link href="/" className="hover:text-[var(--color-primary)]">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={categoryHref} className="hover:text-[var(--color-primary)]">
              {categoryName}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[var(--color-text-primary)]">{name}</span>
          </nav>

          {/* Compact Header Bar: Icon + Title + Bookmark inline (no separate Save row) */}
          <div className="flex items-start justify-between gap-2.5 sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 md:gap-3">
              <ToolIcon icon={icon} color={iconColor} compact />
              <div className="min-w-0">
                <h1 className="calc-page-title break-words">{name}</h1>
                <p className="calc-description mt-0.5 hidden md:block">{shortDescription}</p>
              </div>
            </div>
            <FavoriteButton calculatorId={calculatorId} calculatorName={name} />
          </div>

          {/* Primary Interactive Calculator Workspace & Results */}
          {workspace}

          {/* Mobile-only compact description below primary calculator */}
          <p className="calc-description md:hidden">{shortDescription}</p>

          {/* Compact Educational Anchor Nav */}
          {navItems.length > 0 ? <CalculatorContentNav items={navItems} /> : null}

          {/* Unified Compact Educational Grid: Overview + How-to | Formula */}
          {education ? (
            <section
              aria-label="Calculator guide and formula"
              className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-4"
            >
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
                <div className="min-w-0 space-y-3">
                  <CalculatorOverview
                    name={name}
                    overview={education.overview}
                    scientificQuickGuide={education.scientificQuickGuide}
                    keyboardShortcuts={education.keyboardShortcuts}
                  />
                  <CalculatorInstructions name={name} steps={education.howToUse} />
                </div>

                <div className="min-w-0 border-t border-[var(--color-border)] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                  <CalculatorFormula
                    formula={education.formula}
                    secondaryFormula={education.secondaryFormula}
                  />
                </div>
              </div>
            </section>
          ) : null}

          {/* Worked Examples + Result Explanation */}
          {education ? (
            <section
              aria-label="Worked examples and result guide"
              className="space-y-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-4"
            >
              <WorkedExample examples={education.workedExamples} />
              {education.resultExplanation && (
                <ResultExplanation explanation={education.resultExplanation} />
              )}
            </section>
          ) : null}

          {/* Reference Table + Common Mistakes & Limitations */}
          {education && (education.referenceTable || education.limitations.length > 0) ? (
            <section
              aria-label="Reference table and limitations"
              className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-4"
            >
              <div
                className={
                  education.referenceTable && education.limitations.length > 0
                    ? "grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5"
                    : "space-y-3"
                }
              >
                {education.referenceTable ? (
                  <div className="min-w-0">
                    <ReferenceTable table={education.referenceTable} />
                  </div>
                ) : null}
                {education.limitations.length > 0 ? (
                  <div
                    className={
                      education.referenceTable
                        ? "min-w-0 border-t border-[var(--color-border)] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0"
                        : "min-w-0"
                    }
                  >
                    <CalculatorLimitations items={education.limitations} />
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {/* Related Calculators (Compact 4/2/1 cards) */}
          <RelatedCalculators items={relatedCalculators} />

          {/* Calculator-Specific FAQs */}
          {education && education.faqs.length > 0 ? <CalculatorFaq items={education.faqs} /> : null}

          {/* References & Methodology */}
          {education ? (
            <CalculatorReferences
              references={education.references}
              methodologyNote={education.methodologyNote}
              lastReviewedAt={lastReviewedAt}
            />
          ) : null}
        </div>
      </Container>
    </main>
  );
}
