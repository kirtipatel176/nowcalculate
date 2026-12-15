import type { Metadata } from "next";
import { SavedCalculatorsView } from "@/components/calculators/saved-calculators-view";
import { Container } from "@/components/shared/container";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Saved Calculators | 500tools",
  description: "Your locally saved calculators in this browser.",
  path: "/favorites",
  noIndex: true,
});

export default function FavoritesPage() {
  return (
    <main id="main-content" className="py-8 md:py-10">
      <Container>
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="type-h1">Saved Calculators</h1>
            <p className="type-body max-w-2xl text-[var(--color-text-secondary)]">
              Bookmarked calculator identifiers stored locally in your browser without an account.
            </p>
          </div>
          <SavedCalculatorsView />
        </div>
      </Container>
    </main>
  );
}
