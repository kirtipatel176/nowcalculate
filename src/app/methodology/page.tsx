import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Calculation Methodology and Formula Accuracy | 500tools",
  description:
    "How 500tools implements, tests, and validates financial, mathematical, statistical, date, and health formulas.",
  path: "/methodology",
});

export default function MethodologyPage() {
  return (
    <InformationPageLayout
      currentId="methodology"
      title="Calculation Methodology"
      description="Engineering and mathematical verification standards used across 500tools calculation engines."
      icon="Sigma"
      iconColor="#15803D"
      lastUpdated="2026-12-15"
      toc={[
        { id: "workflow", label: "Verification workflow" },
        { id: "precision", label: "Numerical precision & libraries" },
        { id: "domain-rules", label: "Domain-specific conventions" },
        { id: "testing", label: "Automated mathematical testing" },
      ]}
      relatedIds={["editorial-policy", "corrections", "disclaimer", "about"]}
    >
      <PolicySection id="workflow" title="1. Verification workflow">
        <p>
          Each calculator follows a six-stage lifecycle:{" "}
          <strong>
            Research → Formula verification → Implementation → Mathematical testing → Publication →
            Maintenance
          </strong>
          . Calculation engines live in pure TypeScript modules separated from UI components.
        </p>
      </PolicySection>

      <PolicySection id="precision" title="2. Numerical precision and arithmetic">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Financial engines:</strong> Use <code>decimal.js</code> to avoid binary
            floating-point drift in interest, amortization, compound growth, and tax calculations.
          </li>
          <li>
            <strong>Fraction arithmetic:</strong> Uses exact rational integer arithmetic with
            greatest-common-divisor reduction and zero-denominator guards.
          </li>
          <li>
            <strong>Statistics:</strong> Uses numerically stable variance and standard deviation
            calculations distinguishing sample (<code>n − 1</code>) and population (<code>n</code>)
            denominators.
          </li>
          <li>
            <strong>Date &amp; time:</strong> Uses calendar-aware calculations via{" "}
            <code>date-fns</code> for leap years and varying month lengths.
          </li>
        </ul>
      </PolicySection>

      <PolicySection id="domain-rules" title="3. Domain conventions and limitations">
        <p>
          Every calculator page documents its formula, variable units, worked example, and known
          limitations directly below the workspace. Jurisdiction-specific tax calculators (such as
          Indian Income Tax) are versioned by financial year and tax regime.
        </p>
      </PolicySection>

      <PolicySection id="testing" title="4. Automated mathematical testing">
        <p>
          Calculation engines are tested with Vitest against independently calculated reference
          examples, boundary values, and invalid inputs (such as zero denominators or negative
          durations). Report any discrepancy on{" "}
          <Link href="/report-error" className="text-[var(--color-primary)] hover:underline">
            Report an Error
          </Link>
          .
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
