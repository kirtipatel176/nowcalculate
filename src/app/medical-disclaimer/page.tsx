import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Medical and Health Disclaimer | 500tools",
  description:
    "Clinical limitations and informational scope for BMI, Calorie, Body Fat, Ideal Weight, and Pregnancy Due Date calculators.",
  path: "/medical-disclaimer",
});

export default function MedicalDisclaimerPage() {
  return (
    <InformationPageLayout
      currentId="medical-disclaimer"
      title="Medical Disclaimer"
      description="Important health and clinical limitations for all health, fitness, and pregnancy calculators on 500tools."
      icon="HeartPulse"
      iconColor="#DC2626"
      lastUpdated="2026-12-15"
      toc={[
        { id: "covered", label: "Covered health tools" },
        { id: "limitations", label: "Population & formula limits" },
        { id: "clinical", label: "Not medical advice" },
      ]}
      relatedIds={["disclaimer", "financial-disclaimer", "methodology", "report-error"]}
    >
      <PolicySection id="covered" title="1. Covered health and fitness tools">
        <p>
          This disclaimer applies to the BMI Calculator, Calorie Calculator, Body Fat Calculator,
          Ideal Weight Calculator, Pace Calculator, and Pregnancy Due Date Calculator.
        </p>
      </PolicySection>

      <PolicySection id="limitations" title="2. Population and formula limitations">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Population-level equations (such as BMI, Mifflin-St Jeor, US Navy body fat, and Devine
            ideal weight) provide statistical estimates rather than individual clinical
            measurements.
          </li>
          <li>
            Different published equations can produce different numbers for the same person.
          </li>
          <li>
            Many adult anthropometric formulas do not apply to children, adolescents, pregnant
            individuals, or athletes with high muscle mass.
          </li>
          <li>
            Pregnancy due-date estimates are mathematical projections; clinical ultrasound dating
            takes precedence.
          </li>
        </ul>
      </PolicySection>

      <PolicySection id="clinical" title="3. Not a substitute for medical care">
        <p>
          Results do not constitute medical diagnoses, treatment recommendations, or clinical
          assessments. 500tools is not operated or reviewed by licensed physicians. Consult a
          qualified healthcare provider for personal medical guidance.
        </p>
        <p>
          Formula sources are documented on each calculator page and in our{" "}
          <Link href="/methodology" className="text-[var(--color-primary)] hover:underline">
            Calculation Methodology
          </Link>
          .
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
