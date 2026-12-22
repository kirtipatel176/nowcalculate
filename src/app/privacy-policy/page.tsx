import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy | 500tools",
  description:
    "How 500tools handles browser-local calculator inputs, local storage, hosting logs, and optional Google advertising.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <InformationPageLayout
      currentId="privacy-policy"
      title="Privacy Policy"
      description="Transparent explanation of how 500tools processes calculator inputs locally in your browser and what technical data may be handled by hosting infrastructure."
      icon="ShieldCheck"
      iconColor="#2563EB"
      lastUpdated="2026-12-22"
      statusNote="Draft for pre-launch review: Operator legal name, contact email, and production hosting/analytics/advertising provider disclosures must be confirmed before final publication."
      toc={[
        { id: "intro", label: "Introduction & scope" },
        { id: "calculator-inputs", label: "Calculator input processing" },
        { id: "local-storage", label: "Cookies & local storage" },
        { id: "hosting-logs", label: "Hosting & technical logs" },
        { id: "analytics-ads", label: "Analytics & advertising" },
        { id: "rights", label: "Your privacy choices" },
        { id: "children", label: "Children's privacy & changes" },
      ]}
      relatedIds={["cookie-policy", "advertising-policy", "terms-and-conditions", "contact"]}
    >
      <PolicySection id="intro" title="1. Introduction and scope">
        <p>
          This Privacy Policy explains how 500tools handles information when you visit and use
          our calculators, converters, and informational pages. 500tools operates as a static
          web application with no user accounts and no application database.
        </p>
      </PolicySection>

      <PolicySection id="calculator-inputs" title="2. Calculator input processing">
        <p>
          Standard calculator inputs (such as loan amounts, tax figures, health measurements, or
          grades) are processed locally inside your web browser. 500tools does not transmit
          your calculator inputs to a 500tools backend server or store them in a database.
        </p>
      </PolicySection>

      <PolicySection id="local-storage" title="3. Cookies and browser local storage">
        <p>
          500tools does not set its own HTTP cookies. Google may use cookies if you allow ads. Optional browser{" "}
          <code>localStorage</code> is used solely on your device for:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <code>500tools:favorites:v1</code> — saved calculator identifiers
          </li>
          <li>
            <code>500tools:recent:v1</code> — recently visited calculator identifiers (up to 12)
          </li>
          <li>
            <code>500tools:preferences:v1</code> — language, measurement system and advertising preferences
          </li>
        </ul>
        <p>
          You can clear these keys at any time from our{" "}
          <Link href="/cookie-policy" className="text-[var(--color-primary)] hover:underline">
            Cookie Policy
          </Link>{" "}
          page or your browser settings.
        </p>
      </PolicySection>

      <PolicySection id="hosting-logs" title="4. Hosting and technical logs">
        <p>
          Even though 500tools has no database, standard web hosting and CDN providers
          automatically process technical request metadata (such as IP address, user agent,
          requested URL, and timestamp) in server access logs to deliver pages securely and prevent
          abuse.
        </p>
      </PolicySection>

      <PolicySection id="analytics-ads" title="5. Analytics and advertising services">
        <p>
          If you allow Google AdSense, Google may receive your IP address, page URL, browser
          information and cookie identifiers to deliver, personalize and measure ads. Read{" "}
          <a href="https://policies.google.com/technologies/partner-sites" className="underline">
            how Google uses information from partner sites
          </a>{" "}
          or change your choice in <Link href="/cookie-policy#manage" className="underline">Cookie Preferences</Link>.
        </p>
      </PolicySection>

      <PolicySection id="rights" title="6. Your privacy choices and regional rights">
        <p>
          Depending on your jurisdiction (including India, the European Economic Area, the United
          Kingdom, Switzerland, and California), you may have rights regarding access, deletion, or
          restriction of personal data processed by service providers. Because 500tools does not
          collect personal profiles or store calculator inputs on our servers, most browser-stored
          preferences can be cleared directly on your device.
        </p>
      </PolicySection>

      <PolicySection id="children" title="7. Children's privacy, external links, and updates">
        <p>
          500tools is intended for a general audience and does not knowingly collect personal
          information from children. External links are governed by their respective sites&apos;
          policies. We update this page when practices change and display the latest revision date
          above.
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
