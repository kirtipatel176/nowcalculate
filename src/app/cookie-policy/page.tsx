import type { Metadata } from "next";
import { CookiePreferencesControl } from "@/components/legal/cookie-preferences-control";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Cookie Policy and Privacy Choices | 500tools",
  description:
    "Audit of cookies and browser local storage used on 500tools, plus controls to clear saved preferences.",
  path: "/cookie-policy",
});

export default function CookiePolicyPage() {
  return (
    <InformationPageLayout
      currentId="cookie-policy"
      title="Cookie Policy"
      description="Clear inventory of browser storage technologies used by 500tools and how you can manage or clear them."
      icon="Cookie"
      iconColor="#EA580C"
      lastUpdated="2026-12-15"
      toc={[
        { id: "status", label: "Current cookie status" },
        { id: "inventory", label: "Browser storage inventory" },
        { id: "manage", label: "Manage preferences" },
        { id: "future", label: "Future advertising consent" },
      ]}
      relatedIds={["privacy-policy", "advertising-policy", "terms-and-conditions"]}
    >
      <PolicySection id="status" title="1. Current cookie and tracking status">
        <p>
          500tools does not currently set any first-party or third-party HTTP cookies, and no
          analytics or advertising cookies are loaded. Essential calculator functionality works
          without cookies.
        </p>
      </PolicySection>

      <PolicySection id="inventory" title="2. Verified browser local storage inventory">
        <div className="overflow-x-auto rounded-[8px] border border-[var(--color-border)]">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead className="bg-[var(--color-page-bg)] text-[var(--color-heading)]">
              <tr>
                <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">
                  Storage Key
                </th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">
                  Provider
                </th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">
                  Category
                </th>
                <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">
                  Purpose &amp; Duration
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              <tr>
                <td className="px-3 py-2 font-mono text-[12.5px]">500tools:favorites:v1</td>
                <td className="px-3 py-2">First-party</td>
                <td className="px-3 py-2">Preference</td>
                <td className="px-3 py-2">Stores saved calculator IDs until cleared by user.</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-mono text-[12.5px]">500tools:recent:v1</td>
                <td className="px-3 py-2">First-party</td>
                <td className="px-3 py-2">Preference</td>
                <td className="px-3 py-2">Stores up to 12 recently visited calculator IDs.</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-mono text-[12.5px]">500tools:preferences:v1</td>
                <td className="px-3 py-2">First-party</td>
                <td className="px-3 py-2">Preference</td>
                <td className="px-3 py-2">Stores language and unit system preferences.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </PolicySection>

      <PolicySection id="manage" title="3. Manage your browser storage">
        <CookiePreferencesControl />
      </PolicySection>

      <PolicySection id="future" title="4. Future consent controls">
        <p>
          If optional analytics or advertising technologies (such as Google AdSense) are introduced
          in the future, a compliant consent management interface offering accept, reject, and
          manage-preferences choices will be implemented before loading non-essential scripts.
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
