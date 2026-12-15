import type { Metadata } from "next";
import { CalculatorRequestHelper } from "@/components/legal/calculator-request-helper";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Request a New Calculator | 500tools",
  description:
    "Check existing calculators and prepare a request for a new online calculator or unit converter on 500tools.",
  path: "/request-calculator",
});

export default function RequestCalculatorPage() {
  return (
    <InformationPageLayout
      currentId="request-calculator"
      title="Request a Calculator"
      description="Suggest a new calculator or unit converter. Type a name below to check if an existing tool already covers your use case."
      icon="CirclePlus"
      iconColor="#2563EB"
      lastUpdated="2026-12-15"
      relatedIds={["report-error", "sitemap", "contact", "faq"]}
    >
      <PolicySection id="request-builder" title="Prepare a calculator request">
        <CalculatorRequestHelper />
      </PolicySection>

      <PolicySection id="review-note" title="How requests are prioritized">
        <p>
          We prioritize calculators with clear, verifiable formulas and broad usefulness. Submitting
          a request does not guarantee immediate implementation.
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
