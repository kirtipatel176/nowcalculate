import Link from "next/link";
import { Globe } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { COUNTRIES } from "@/data/countries";
import type { CountryDefinition } from "@/types/calculator";

interface CountryCalculatorsProps {
  countries?: readonly CountryDefinition[];
}

export function CountryCalculators({ countries = COUNTRIES }: CountryCalculatorsProps) {
  const published = countries.filter((country) => country.status === "published");
  if (published.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="countries-heading" className="py-6 md:py-8 xl:py-10">
      <Container>
        <div className="space-y-5">
          <SectionHeading
            id="countries-heading"
            title="Calculators by country"
            description="Localized financial and tax calculators with jurisdiction-specific rules."
          />
          <div className="sc-card-grid">
            {published.map((country) => (
              <Link
                key={country.code}
                href={`/countries/${country.slug}`}
                className="group flex min-h-[88px] items-center gap-4 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors duration-150 hover:border-[var(--color-primary)]"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[10px] bg-[var(--color-selected-bg)] text-[var(--color-primary)]"
                >
                  <Globe size={22} strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="type-card-title block transition-colors duration-150 group-hover:text-[var(--color-primary)]">
                    {country.name}
                  </span>
                  <span className="type-description block">
                    {country.currencyCode} · {country.measurementSystem}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
