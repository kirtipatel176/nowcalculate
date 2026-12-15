import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact 500tools | Support and Feedback",
  description:
    "How to reach 500tools for calculator support, error reports, new tool requests, privacy inquiries, copyright concerns, and advertising inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <InformationPageLayout
      currentId="contact"
      title="Contact Us"
      description="Support channels and guidance for feedback, calculation error reports, calculator requests, privacy questions, and business inquiries."
      icon="Mail"
      iconColor="#0E7490"
      lastUpdated="2026-12-15"
      statusNote="Publication blocker: A verified public contact email address has not yet been configured for this static build. No fake contact form or unverified email address is displayed."
      toc={[
        { id: "inquiry-types", label: "Supported inquiry types" },
        { id: "self-service", label: "Structured reporting tools" },
        { id: "privacy-notice", label: "Privacy notice for inquiries" },
      ]}
      relatedIds={["report-error", "request-calculator", "privacy-policy", "corrections"]}
    >
      <PolicySection id="inquiry-types" title="Supported inquiry types">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>General questions and calculator usage support</li>
          <li>Incorrect calculation results or formula discrepancies</li>
          <li>New calculator or unit converter requests</li>
          <li>Privacy-related inquiries and browser storage questions</li>
          <li>Copyright or content concerns</li>
          <li>Advertising and business inquiries</li>
        </ul>
      </PolicySection>

      <PolicySection id="self-service" title="Structured reporting and request tools">
        <p>
          While our public email channel is being finalized prior to production launch, you can use
          our structured local helpers to format your inquiry cleanly:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <Link href="/report-error" className="text-[var(--color-primary)] hover:underline">
              Report a Calculator Error
            </Link>{" "}
            — prepare a structured bug or formula report without sending sensitive inputs.
          </li>
          <li>
            <Link
              href="/request-calculator"
              className="text-[var(--color-primary)] hover:underline"
            >
              Request a New Calculator
            </Link>{" "}
            — check for existing tools first and format a new tool proposal.
          </li>
        </ul>
      </PolicySection>

      <PolicySection id="privacy-notice" title="Privacy notice for support inquiries">
        <p>
          Please never include medical records, banking credentials, government IDs, or personal
          financial documents in any message or error report. Use non-sensitive example numbers only.
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
