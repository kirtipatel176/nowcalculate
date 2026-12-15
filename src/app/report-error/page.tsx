import type { Metadata } from "next";
import Link from "next/link";
import { ErrorReportHelper } from "@/components/legal/error-report-helper";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Report a Calculator Error | 500tools",
  description:
    "Report an incorrect calculation result, formula issue, unit conversion bug, mobile layout issue, or accessibility barrier on 500tools.",
  path: "/report-error",
});

export default function ReportErrorPage() {
  return (
    <InformationPageLayout
      currentId="report-error"
      title="Report an Error"
      description="Help us keep every formula and interface accurate by preparing a structured issue report with non-sensitive example inputs."
      icon="Bug"
      iconColor="#DC2626"
      lastUpdated="2026-12-15"
      relatedIds={["corrections", "methodology", "request-calculator", "contact"]}
    >
      <PolicySection id="report-builder" title="Structured error report">
        <ErrorReportHelper />
      </PolicySection>

      <PolicySection id="after-report" title="What happens next">
        <p>
          Reported calculation issues are reproduced against verified references, covered by unit
          tests, and documented on our{" "}
          <Link href="/corrections" className="text-[var(--color-primary)] hover:underline">
            Accuracy &amp; Corrections
          </Link>{" "}
          page when material formula updates are made.
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
