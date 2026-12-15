import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Editorial Policy and Content Standards | 500tools",
  description:
    "How 500tools researches formulas, writes educational explanations, maintains editorial independence, and handles corrections.",
  path: "/editorial-policy",
});

export default function EditorialPolicyPage() {
  return (
    <InformationPageLayout
      currentId="editorial-policy"
      title="Editorial Policy"
      description="Our standards for formula research, plain-language explanations, source transparency, and editorial independence."
      icon="BookOpen"
      iconColor="#4F46E5"
      lastUpdated="2026-12-15"
      toc={[
        { id: "principles", label: "Editorial principles" },
        { id: "sources", label: "Source selection" },
        { id: "review", label: "Transparency & AI disclosure" },
        { id: "independence", label: "Advertising independence" },
      ]}
      relatedIds={["methodology", "corrections", "advertising-policy", "about"]}
    >
      <PolicySection id="principles" title="1. Editorial principles">
        <p>
          Every calculator page on 500tools aims to explain what the tool computes, what
          inputs are required, which assumptions apply, and where the formula has limitations. We
          avoid inflated marketing copy and prioritize concise, verifiable explanations.
        </p>
      </PolicySection>

      <PolicySection id="sources" title="2. Source selection and verification">
        <p>
          Formulas and constants are cross-checked against established mathematical definitions,
          SI/NIST unit standards, peer-reviewed health equations (such as Mifflin-St Jeor and US
          Navy circumference equations), and official statutory tax schedules where applicable.
        </p>
      </PolicySection>

      <PolicySection id="review" title="3. Author transparency and human oversight">
        <p>
          500tools software and documentation are developed using structured engineering
          workflows, including AI-assisted coding and drafting reviewed by the site maintainer and
          verified by automated mathematical unit tests.
        </p>
        <p>
          We do not claim that content has been reviewed by licensed physicians, CPAs, or financial
          advisers unless a named, verified professional review has actually taken place.
        </p>
      </PolicySection>

      <PolicySection id="independence" title="4. Advertising independence and corrections">
        <p>
          Formula selection, default parameters, and educational content are never altered to favor
          any advertiser. Errors can be reported via{" "}
          <Link href="/report-error" className="text-[var(--color-primary)] hover:underline">
            Report an Error
          </Link>{" "}
          and are tracked on{" "}
          <Link href="/corrections" className="text-[var(--color-primary)] hover:underline">
            Accuracy &amp; Corrections
          </Link>
          .
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
