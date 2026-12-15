import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Disclaimer | 500tools",
  description:
    "General disclaimer covering calculation assumptions, rounding, financial, medical, tax, and construction estimates on 500tools.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <InformationPageLayout
      currentId="disclaimer"
      title="General Disclaimer"
      description="Important information about the scope, assumptions, and limitations of calculator results published on 500tools."
      icon="TriangleAlert"
      iconColor="#B45309"
      lastUpdated="2026-12-15"
      toc={[
        { id: "general", label: "Informational purpose" },
        { id: "precision", label: "Rounding & assumptions" },
        { id: "domain-specific", label: "Domain-specific disclaimers" },
        { id: "reporting", label: "Reporting errors" },
      ]}
      relatedIds={["financial-disclaimer", "medical-disclaimer", "methodology", "report-error"]}
    >
      <PolicySection id="general" title="1. Informational and educational purpose">
        <p>
          All calculators, converters, formulas, and guides on 500tools are provided for general
          informational and educational purposes only. Actual real-world outcomes may differ from
          estimates.
        </p>
      </PolicySection>

      <PolicySection id="precision" title="2. Rounding, user inputs, and assumptions">
        <p>
          Results depend entirely on the accuracy of the numbers you enter and the mathematical
          model documented on each calculator page. Intermediate rounding, display precision,
          compounding conventions, and unit conversions are documented in our{" "}
          <Link href="/methodology" className="text-[var(--color-primary)] hover:underline">
            Calculation Methodology
          </Link>
          .
        </p>
      </PolicySection>

      <PolicySection id="domain-specific" title="3. Domain-specific disclaimers">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Financial &amp; Tax:</strong> See our{" "}
            <Link
              href="/financial-disclaimer"
              className="text-[var(--color-primary)] hover:underline"
            >
              Financial Disclaimer
            </Link>{" "}
            for loans, mortgages, investments, salaries, and tax rules.
          </li>
          <li>
            <strong>Health &amp; Medical:</strong> See our{" "}
            <Link
              href="/medical-disclaimer"
              className="text-[var(--color-primary)] hover:underline"
            >
              Medical Disclaimer
            </Link>{" "}
            for BMI, calorie, body fat, ideal weight, and pregnancy tools.
          </li>
          <li>
            <strong>Construction &amp; Engineering:</strong> Area, volume, and concrete estimates do
            not replace site inspections, structural engineering, or local building codes.
          </li>
        </ul>
      </PolicySection>

      <PolicySection id="reporting" title="4. Reporting incorrect calculations">
        <p>
          A disclaimer never excuses a broken formula. If you notice any discrepancy, please let us
          know via{" "}
          <Link href="/report-error" className="text-[var(--color-primary)] hover:underline">
            Report an Error
          </Link>
          .
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
