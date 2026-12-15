import type { Metadata } from "next";
import { RecentCalculatorsView } from "@/components/calculators/recent-calculators-view";
import { Container } from "@/components/shared/container";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Recently Used Calculators | 500tools",
  description: "Calculators you recently opened in this browser.",
  path: "/recent",
  noIndex: true,
});

export default function RecentPage() {
  return (
    <main id="main-content" className="py-8 md:py-10">
      <Container>
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="type-h1">Recently Used</h1>
            <p className="type-body max-w-2xl text-[var(--color-text-secondary)]">
              Recently visited calculator identifiers stored locally in your browser. Inputs and
              results are never recorded.
            </p>
          </div>
          <RecentCalculatorsView />
        </div>
      </Container>
    </main>
  );
}
