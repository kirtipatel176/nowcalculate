import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchResultsPage } from "@/components/search/search-results-page";
import { Container } from "@/components/shared/container";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Search Calculators | 500tools",
  description: "Search 500tools tools, formulas, and unit converters.",
  path: "/search",
  noIndex: true,
});

function SearchResultsFallback() {
  return (
    <main id="main-content" className="py-6 md:py-8 lg:py-10">
      <Container>
        <div className="mx-auto max-w-4xl space-y-4">
          <h1 className="type-h1">Search results</h1>
          <p className="text-[14px] text-[var(--color-text-secondary)]">Loading search...</p>
        </div>
      </Container>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchResultsFallback />}>
      <SearchResultsPage />
    </Suspense>
  );
}
