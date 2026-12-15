import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms and Conditions | 500tools",
  description:
    "Terms and Conditions governing permitted use, intellectual property, calculation limitations, and disclaimers for 500tools.",
  path: "/terms-and-conditions",
});

export default function TermsAndConditionsPage() {
  return (
    <InformationPageLayout
      currentId="terms-and-conditions"
      title="Terms and Conditions"
      description="Terms governing your access to and use of the 500tools website, calculators, converters, and educational documentation."
      icon="FileText"
      iconColor="#7C3AED"
      lastUpdated="2026-12-15"
      statusNote="Draft for legal review: Governing jurisdiction, operator entity details, and contact email should be confirmed before final production publication."
      toc={[
        { id: "acceptance", label: "Acceptance & scope" },
        { id: "permitted-use", label: "Permitted & prohibited use" },
        { id: "accuracy", label: "Calculation limitations" },
        { id: "ip", label: "Intellectual property" },
        { id: "liability", label: "Warranties & liability" },
        { id: "changes", label: "Modifications & contact" },
      ]}
      relatedIds={["disclaimer", "privacy-policy", "financial-disclaimer", "medical-disclaimer"]}
    >
      <PolicySection id="acceptance" title="1. Acceptance and scope">
        <p>
          By accessing or using 500tools, you agree to these Terms and Conditions. All
          calculators and converters on 500tools are provided free of charge for informational
          and educational use.
        </p>
      </PolicySection>

      <PolicySection id="permitted-use" title="2. Permitted use and prohibited activities">
        <p>
          You may use 500tools for personal, educational, and internal business calculations.
          You agree not to:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Attempt to disrupt, overload, or bypass site security controls</li>
          <li>Scrape or mirror the site in a way that degrades availability for others</li>
          <li>Misrepresent 500tools outputs as certified professional advice</li>
        </ul>
      </PolicySection>

      <PolicySection id="accuracy" title="3. Calculation accuracy limitations">
        <p>
          While we test formulas and conversions carefully, results depend on user-entered inputs
          and documented mathematical assumptions. See our{" "}
          <Link href="/disclaimer" className="text-[var(--color-primary)] hover:underline">
            Disclaimer
          </Link>{" "}
          and{" "}
          <Link href="/methodology" className="text-[var(--color-primary)] hover:underline">
            Calculation Methodology
          </Link>{" "}
          for full details.
        </p>
      </PolicySection>

      <PolicySection id="ip" title="4. Intellectual property">
        <p>
          The 500tools name, interface design, original educational text, and custom code are
          protected by applicable copyright and intellectual property laws.
        </p>
      </PolicySection>

      <PolicySection id="liability" title="5. Warranties, liability, and consumer rights">
        <p>
          To the maximum extent permitted by applicable law, the website is provided &ldquo;as
          is&rdquo; and &ldquo;as available&rdquo; without warranties of uninterrupted availability
          or fitness for a particular regulated purpose. Nothing in these terms excludes or limits
          mandatory consumer rights that cannot be waived under your local law.
        </p>
      </PolicySection>

      <PolicySection id="changes" title="6. Service modifications and updates">
        <p>
          We may add, update, or retire calculators or update these Terms from time to time.
          Continued use after updates indicates acceptance of the revised Terms.
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
