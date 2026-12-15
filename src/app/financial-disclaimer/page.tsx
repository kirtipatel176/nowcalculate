import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Financial and Investment Disclaimer | 500tools",
  description:
    "Important limitations and assumptions for loan, EMI, mortgage, compound interest, ROI, CAGR, salary, FD, RD, and tax calculators.",
  path: "/financial-disclaimer",
});

export default function FinancialDisclaimerPage() {
  return (
    <InformationPageLayout
      currentId="financial-disclaimer"
      title="Financial Disclaimer"
      description="Scope, mathematical assumptions, and limitations for all financial, investment, salary, and tax calculators on 500tools."
      icon="Landmark"
      iconColor="#15803D"
      lastUpdated="2026-12-15"
      toc={[
        { id: "covered", label: "Covered calculators" },
        { id: "assumptions", label: "Key assumptions & variables" },
        { id: "not-advice", label: "Not financial or tax advice" },
      ]}
      relatedIds={["disclaimer", "medical-disclaimer", "methodology", "report-error"]}
    >
      <PolicySection id="covered" title="1. Covered calculators">
        <p>
          This disclaimer applies to all finance, investment, and taxation tools on 500tools,
          including Loan, EMI, Mortgage, Car Loan, Compound Interest, Simple Interest, FD, RD,
          Stock Average, ROI, CAGR, Salary, GST, and Income Tax calculators.
        </p>
      </PolicySection>

      <PolicySection id="assumptions" title="2. Key assumptions and real-world differences">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Lending terms:</strong> Actual lender offers may include origination fees,
            prepayment penalties, insurance, or day-count conventions that differ from standard
            amortization.
          </li>
          <li>
            <strong>Investments:</strong> Historical or hypothetical returns, CAGR, and ROI are not
            guarantees of future performance. Inflation, taxes, and fees reduce net returns.
          </li>
          <li>
            <strong>Tax &amp; payroll:</strong> Tax slabs, rebates, surcharges, and payroll
            deductions depend on jurisdiction, filing status, and financial year.
          </li>
        </ul>
      </PolicySection>

      <PolicySection id="not-advice" title="3. Not personalized financial or tax advice">
        <p>
          500tools does not provide regulated investment advisory, accounting, or tax filing
          services. Always verify consequential financial decisions with a qualified professional
          or official institution. See our{" "}
          <Link href="/methodology" className="text-[var(--color-primary)] hover:underline">
            Calculation Methodology
          </Link>{" "}
          for formula details.
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
