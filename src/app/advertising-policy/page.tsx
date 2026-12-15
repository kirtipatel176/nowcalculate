import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Advertising and Monetization Policy | 500tools",
  description:
    "Current advertising status, editorial independence, and future monetization standards for 500tools.",
  path: "/advertising-policy",
});

export default function AdvertisingPolicyPage() {
  return (
    <InformationPageLayout
      currentId="advertising-policy"
      title="Advertising Policy"
      description="Transparency about how 500tools is funded, current advertising status, and safeguards for user experience and editorial independence."
      icon="Megaphone"
      iconColor="#9333EA"
      lastUpdated="2026-12-15"
      toc={[
        { id: "status", label: "Current advertising status" },
        { id: "standards", label: "Future ad placement standards" },
        { id: "independence", label: "Editorial independence" },
      ]}
      relatedIds={["privacy-policy", "cookie-policy", "editorial-policy", "contact"]}
    >
      <PolicySection id="status" title="1. Current advertising status">
        <p>
          Advertising is <strong>not currently active</strong> on 500tools. No third-party ad
          networks, Google AdSense scripts, affiliate links, or sponsored placements are enabled in
          this build.
        </p>
      </PolicySection>

      <PolicySection id="standards" title="2. Future advertising and consent standards">
        <p>
          To keep calculators free to access, 500tools may introduce display advertising (such
          as Google AdSense) in the future. Before enabling any advertising scripts:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Our{" "}
            <Link href="/privacy-policy" className="text-[var(--color-primary)] hover:underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/cookie-policy" className="text-[var(--color-primary)] hover:underline">
              Cookie Policy
            </Link>{" "}
            will be updated with exact disclosures.
          </li>
          <li>
            Required regional consent management controls will be implemented before loading
            non-essential cookies or ad scripts.
          </li>
          <li>
            Ads will never be placed misleadingly near calculator inputs, nor will they block
            access to calculation results.
          </li>
        </ul>
      </PolicySection>

      <PolicySection id="independence" title="3. Editorial independence">
        <p>
          Advertisers have zero influence over calculator formulas, tax rates, health equations, or
          educational content.
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
