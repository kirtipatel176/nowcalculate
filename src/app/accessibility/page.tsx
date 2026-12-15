import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Accessibility Statement | 500tools",
  description:
    "Accessibility features, WCAG 2.2 AA goals, keyboard navigation, and how to report accessibility barriers on 500tools.",
  path: "/accessibility",
});

export default function AccessibilityPage() {
  return (
    <InformationPageLayout
      currentId="accessibility"
      title="Accessibility Statement"
      description="Our approach to building usable, keyboard-accessible, and screen-reader-friendly calculators across desktop and mobile."
      icon="Accessibility"
      iconColor="#0369A1"
      lastUpdated="2026-12-15"
      toc={[
        { id: "goals", label: "Accessibility goals" },
        { id: "features", label: "Implemented features" },
        { id: "limitations", label: "Known limitations & feedback" },
      ]}
      relatedIds={["report-error", "contact", "faq", "about"]}
    >
      <PolicySection id="goals" title="1. Accessibility goals">
        <p>
          500tools aims to align with the Web Content Accessibility Guidelines (WCAG) 2.2 Level
          AA so that calculation tools remain usable for people using keyboards, screen readers,
          screen magnification, or mobile touch devices. We do not claim formal third-party WCAG
          certification.
        </p>
      </PolicySection>

      <PolicySection id="features" title="2. Implemented accessibility features">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Semantic HTML landmarks, single H1 per page, and logical heading hierarchy</li>
          <li>Explicit form labels, error alerts, and minimum 44px interactive touch targets</li>
          <li>Visible keyboard focus indicators and skip-to-content navigation</li>
          <li>Support for <code>prefers-reduced-motion</code> across transitions</li>
          <li>Responsive layouts verified across 320px to 1920px viewports</li>
        </ul>
      </PolicySection>

      <PolicySection id="limitations" title="3. Known limitations and reporting barriers">
        <p>
          Complex interactive charts and dense tabular schedules may require horizontal scrolling
          inside their container on narrow screens. If you encounter any accessibility barrier,
          please report it via{" "}
          <Link href="/report-error" className="text-[var(--color-primary)] hover:underline">
            Report an Error
          </Link>
          .
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
