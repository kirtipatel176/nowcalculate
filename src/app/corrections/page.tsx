import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Accuracy Standards and Corrections | 500tools",
  description:
    "How 500tools investigates, tests, and publishes corrections for mathematical, unit conversion, or display issues.",
  path: "/corrections",
});

interface CorrectionEntry {
  calculatorName: string;
  dateReported: string;
  issueSummary: string;
  correctionSummary: string;
  dateCorrected: string;
  version?: string;
}

const RECORDED_CORRECTIONS: readonly CorrectionEntry[] = [];

export default function CorrectionsPage() {
  return (
    <InformationPageLayout
      currentId="corrections"
      title="Accuracy and Corrections"
      description="Our process for investigating reported calculation issues, deploying verified fixes, and maintaining a transparent corrections log."
      icon="FileCheck"
      iconColor="#0E7490"
      lastUpdated="2026-12-15"
      toc={[
        { id: "commitment", label: "Accuracy commitment" },
        { id: "process", label: "Investigation & fix process" },
        { id: "log", label: "Corrections log" },
      ]}
      relatedIds={["report-error", "methodology", "editorial-policy", "contact"]}
    >
      <PolicySection id="commitment" title="1. Commitment to accurate calculations">
        <p>
          Calculation accuracy is our highest priority. If a formula, rounding rule, unit
          conversion factor, or edge-case guard is found to be inaccurate, we investigate and fix
          it promptly.
        </p>
      </PolicySection>

      <PolicySection id="process" title="2. How reports are investigated and tested">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>
            A user submits an issue via{" "}
            <Link href="/report-error" className="text-[var(--color-primary)] hover:underline">
              Report an Error
            </Link>
            .
          </li>
          <li>The reported inputs and formula are reproduced against authoritative references.</li>
          <li>
            A regression test is added to the automated test suite before or alongside the fix.
          </li>
          <li>The updated static build is verified and deployed, and material fixes are logged.</li>
        </ol>
      </PolicySection>

      <PolicySection id="log" title="3. Public corrections log">
        {RECORDED_CORRECTIONS.length === 0 ? (
          <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-page-bg)] p-4 text-[13.5px] text-[var(--color-text-secondary)]">
            No post-launch formula corrections have been recorded yet. Verified material
            corrections will appear here with the calculator name, report date, summary, and fix
            date.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[8px] border border-[var(--color-border)]">
            <table className="w-full border-collapse text-left text-[13.5px]">
              <thead className="bg-[var(--color-page-bg)] text-[var(--color-heading)]">
                <tr>
                  <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">
                    Calculator
                  </th>
                  <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">
                    Reported
                  </th>
                  <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">
                    Issue &amp; Correction
                  </th>
                  <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">
                    Corrected
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {RECORDED_CORRECTIONS.map((entry) => (
                  <tr key={`${entry.calculatorName}-${entry.dateCorrected}`}>
                    <td className="px-3 py-2 font-medium">{entry.calculatorName}</td>
                    <td className="px-3 py-2">{entry.dateReported}</td>
                    <td className="px-3 py-2">
                      {entry.issueSummary} — {entry.correctionSummary}
                    </td>
                    <td className="px-3 py-2">{entry.dateCorrected}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PolicySection>
    </InformationPageLayout>
  );
}
