import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { Container } from "@/components/shared/container";
import { CALCULATORS } from "@/data/calculators";
import {
  getCalculatorHref,
  getCardDescription,
  getPublishedCalculators,
} from "@/lib/validation/registry";

export default function NotFound() {
  const popular = getPublishedCalculators(CALCULATORS)
    .filter((c) => c.popular)
    .slice(0, 6);

  return (
    <main id="main-content" className="py-10 md:py-14">
      <Container>
        <section
          aria-labelledby="not-found-heading"
          className="mx-auto max-w-3xl rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-8"
        >
          <div className="flex items-start gap-3">
            <span
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#64748B] text-white"
              aria-hidden="true"
            >
              <FileQuestion size={20} strokeWidth={2} />
            </span>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[var(--color-text-muted)]">
                404 Error
              </p>
              <h1 id="not-found-heading" className="type-h1 mt-0.5">
                Page not found
              </h1>
              <p className="type-body mt-2 text-[var(--color-text-secondary)]">
                The page you are looking for may have moved or no longer exists.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-[var(--color-primary)] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              Return to homepage
            </Link>
            <Link
              href="/calculators"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-[14px] font-medium text-[var(--color-heading)] hover:bg-[var(--color-page-bg)]"
            >
              Browse all calculators
            </Link>
            <Link
              href="/search"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-[14px] font-medium text-[var(--color-heading)] hover:bg-[var(--color-page-bg)]"
            >
              Search calculators
            </Link>
            <Link
              href="/report-error"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-[14px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
            >
              Report a broken link
            </Link>
          </div>

          {popular.length > 0 ? (
            <div className="mt-8 border-t border-[var(--color-border)] pt-6">
              <h2 className="text-[16px] font-semibold text-[var(--color-heading)]">
                Popular calculators
              </h2>
              <div className="sc-card-grid mt-3">
                {popular.map((calc) => (
                  <CalculatorCard
                    key={calc.id}
                    href={getCalculatorHref(calc)}
                    title={calc.name}
                    description={getCardDescription(calc)}
                    icon={calc.icon}
                    iconColor={calc.iconColor}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </Container>
    </main>
  );
}
