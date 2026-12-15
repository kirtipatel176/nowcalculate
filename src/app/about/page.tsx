import type { Metadata } from "next";
import Link from "next/link";
import { InformationPageLayout, PolicySection } from "@/components/legal/information-page-layout";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getPublishedCalculators, getPublishedCategories } from "@/lib/validation/registry";

export const metadata: Metadata = buildPageMetadata({
  title: "About 500tools | Free Online Calculators",
  description:
    "Learn what 500tools is, how browser-local calculations work, and how we verify formulas across mathematics, finance, health, and unit conversion.",
  path: "/about",
});

export default function AboutPage() {
  const publishedCount = getPublishedCalculators(CALCULATORS).length;
  const categoryCount = getPublishedCategories(CATEGORIES).length;

  return (
    <InformationPageLayout
      currentId="about"
      title="About 500tools"
      description="An independent, static-first online calculator and unit conversion platform built for speed, clarity, and browser-local privacy."
      icon="Info"
      iconColor="#2563EB"
      lastUpdated="2026-12-15"
      toc={[
        { id: "what-it-is", label: "What 500tools is" },
        { id: "who-it-serves", label: "Who it is designed for" },
        { id: "architecture", label: "Browser-local architecture" },
        { id: "accuracy", label: "Accuracy & verification" },
        { id: "publisher", label: "Publisher & feedback" },
      ]}
      relatedIds={["methodology", "editorial-policy", "privacy-policy", "contact"]}
    >
      <PolicySection id="what-it-is" title="What 500tools is">
        <p>
          500tools provides {publishedCount} published calculators and unit converters across{" "}
          {categoryCount} categories, including mathematics, finance, investment, health, fitness,
          education, construction, statistics, taxation, and everyday conversions.
        </p>
        <p>
          The platform was created to offer fast, uncluttered calculation tools without mandatory
          user accounts, paywalls, or unnecessary distractions.
        </p>
      </PolicySection>

      <PolicySection id="who-it-is" title="Who it is designed for">
        <p>
          Tools are designed for students, households, engineers, builders, investors, and anyone
          who needs quick, transparent calculations with clearly labeled inputs, units, worked
          examples, and documented formulas.
        </p>
      </PolicySection>

      <PolicySection id="architecture" title="Browser-local calculation architecture">
        <p>
          Every standard calculator on 500tools executes locally inside your web browser using
          JavaScript/TypeScript. Your calculation inputs are not sent to a 500tools database or
          stored on a backend server.
        </p>
        <p>
          Optional browser <code>localStorage</code> is used only to remember your saved calculators,
          recently visited tools, and display preferences on your own device.
        </p>
      </PolicySection>

      <PolicySection id="accuracy" title="Calculation accuracy and transparency">
        <p>
          Financial tools use fixed-point decimal arithmetic via <code>decimal.js</code>, fraction
          tools use exact rational arithmetic, and scientific/statistical tools use documented
          algorithms with automated unit tests.
        </p>
        <p>
          Read more in our{" "}
          <Link href="/methodology" className="text-[var(--color-primary)] hover:underline">
            Calculation Methodology
          </Link>{" "}
          and{" "}
          <Link href="/editorial-policy" className="text-[var(--color-primary)] hover:underline">
            Editorial Policy
          </Link>
          .
        </p>
      </PolicySection>

      <PolicySection id="publisher" title="Publisher status and reporting issues">
        <p>
          500tools is currently an independently developed web application. No external
          professional team, institutional partnership, or third-party certification is claimed.
        </p>
        <p>
          If you spot an error or want to suggest a tool, visit{" "}
          <Link href="/report-error" className="text-[var(--color-primary)] hover:underline">
            Report an Error
          </Link>{" "}
          or{" "}
          <Link href="/contact" className="text-[var(--color-primary)] hover:underline">
            Contact Us
          </Link>
          .
        </p>
      </PolicySection>
    </InformationPageLayout>
  );
}
