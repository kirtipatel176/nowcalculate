import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Advertising and Monetization Policy | 500tools",
  description:
    "Current advertising status, editorial independence, and monetization standards for 500tools.",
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
      lastUpdated="2026-12-22"
      toc={[
        { id: "status", label: "Current advertising status" },
        { id: "standards", label: "Ad placement standards" },
        { id: "independence", label: "Editorial independence" },
      ]}
      relatedIds={["privacy-policy", "cookie-policy", "editorial-policy", "contact"]}
    >
      <PolicySection id="status" title="1. Current advertising status">
        <p>
          500tools loads Google AdSense only if you opt in through{" "}
          <Link href="/cookie-policy#manage" className="underline">Cookie Preferences</Link>.
          You can use every calculator without enabling ads.
        </p>
      </PolicySection>

      <PolicySection id="standards" title="2. Advertising and consent standards">
        <p>
          You can withdraw permission in Cookie Preferences. See our{" "}
          <Link href="/privacy-policy#analytics-ads" className="underline">Privacy Policy</Link>{" "}
          for details about data Google may receive.
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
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
