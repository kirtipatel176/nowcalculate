import type { Metadata } from "next";
import { AccessibleFAQ, type FaqEntry } from "@/components/legal/accessible-faq";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Frequently Asked Questions | 500tools",
  description:
    "Answers to common questions about how 500tools works, calculation accuracy, browser-local privacy, mobile support, and error reporting.",
  path: "/faq",
});

const PLATFORM_FAQS: readonly FaqEntry[] = [
  {
    id: "free",
    question: "Are the calculators free to use?",
    answer:
      "Yes. All published calculators, unit converters, and formula guides on 500tools are free to use without paywalls or usage limits.",
  },
  {
    id: "account",
    question: "Do I need to create an account?",
    answer:
      "No. 500tools has no user accounts, login walls, or registration requirements.",
  },
  {
    id: "how-calculated",
    question: "How are calculations performed?",
    answer:
      "All standard calculations run locally inside your browser using JavaScript/TypeScript. Financial tools use Decimal.js, fraction tools use exact rational arithmetic, and date tools use calendar-aware calculations.",
  },
  {
    id: "stored",
    question: "Are my calculator inputs stored on a server?",
    answer:
      "No. Calculator inputs remain in your browser and are not transmitted to a 500tools database. Optional localStorage is used only on your device for saved favorites, recent tools, and preferences.",
  },
  {
    id: "accuracy",
    question: "How accurate are the results?",
    answer:
      "Each calculator is tested against reference examples and boundary cases. However, real-world outcomes (such as lender fees, tax filings, or clinical measurements) can differ from mathematical estimates.",
  },
  {
    id: "different-results",
    question: "Why do different calculators sometimes produce slightly different results?",
    answer:
      "Different domains have multiple valid conventions (for example, US Navy vs. Jackson-Pollock body fat equations, or quarterly vs. monthly deposit compounding). Each tool documents the method it uses.",
  },
  {
    id: "mobile",
    question: "Can I use 500tools on mobile devices?",
    answer:
      "Yes. Every page and calculator workspace is designed and tested across mobile, tablet, and desktop viewports starting from 320px width.",
  },
  {
    id: "request-or-error",
    question: "How do I request a new calculator or report an error?",
    answer:
      "Use the Request a Calculator page to check existing tools and draft a proposal, or the Report an Error page to prepare a structured bug report.",
  },
  {
    id: "professional-advice",
    question: "Can calculator results replace professional financial, tax, or medical advice?",
    answer:
      "No. Results are informational and educational estimates only and do not substitute for advice from a qualified financial, tax, engineering, or medical professional.",
  },
  {
    id: "funded",
    question: "How is 500tools funded?",
    answer:
      "Advertising is not currently active on 500tools. If display advertising is added in the future, it will be disclosed in our Advertising, Privacy, and Cookie policies.",
  },
];

export default function FaqPage() {
  return (
    <InformationPageLayout
      currentId="faq"
      title="Frequently Asked Questions"
      description="Clear answers about how 500tools works, browser-local privacy, formula accuracy, and platform support."
      icon="CircleHelp"
      iconColor="#EA580C"
      lastUpdated="2026-12-15"
      relatedIds={["about", "methodology", "privacy-policy", "report-error"]}
    >
      <PolicySection id="questions" title="Common questions">
        <AccessibleFAQ items={PLATFORM_FAQS} />
      </PolicySection>
    </InformationPageLayout>
  );
}
