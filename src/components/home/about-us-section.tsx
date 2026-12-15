import Link from "next/link";
import { ArrowRight, BookOpen, Calculator, ShieldCheck } from "lucide-react";
import { Container } from "@/components/shared/container";

const PILLARS = [
  {
    title: "100% Browser-Local",
    description:
      "Every calculation runs locally in your browser with zero sign-up and no personal inputs stored.",
    icon: ShieldCheck,
    color: "#2563EB",
  },
  {
    title: "Verified Formulas",
    description:
      "Transparent equations, step-by-step calculations, and exact decimal precision you can inspect.",
    icon: BookOpen,
    color: "#15803D",
  },
  {
    title: "Built for Speed & Clarity",
    description:
      "Compact utility workspaces, instant unit conversions, and universal search across desktop and mobile.",
    icon: Calculator,
    color: "#DC2626",
  },
] as const;

export function AboutUsSection() {
  return (
    <section
      aria-labelledby="about-us-heading"
      className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-6 md:py-8"
    >
      <Container>
        <div className="mx-auto max-w-4xl text-center">
          <h2
            id="about-us-heading"
            className="text-[15px] font-semibold text-[var(--color-text-primary)]"
          >
            About us
          </h2>

          <p className="mt-4 text-[14px] leading-[1.65] text-[var(--color-text-secondary)] md:text-[15px]">
            Everyday decisions often come down to numbers. Should I take this loan or compare EMIs?
            What is my BMI or daily calorie target? How much will compound interest grow over time,
            or what is the final price after a store discount? Often, we skip the math because
            formulas feel tedious or tools demand sign-ups.{" "}
            <span className="font-medium text-[var(--color-text-primary)]">500tools</span> is
            built to change that:
          </p>

          <p className="mx-auto mt-5 max-w-2xl text-[22px] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--color-text-primary)] md:text-[26px]">
            We build fast, transparent browser tools that make every calculation clear for anyone to
            solve.
          </p>

          <div className="mt-6 flex justify-center">
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[var(--color-text-primary)] px-5 py-2.5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--color-navy)]"
            >
              <span>Read more about us</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-8 grid max-w-5xl grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex items-start gap-3.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-4 text-left"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: pillar.color }}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] text-white"
                >
                  <Icon size={20} strokeWidth={2} />
                </span>
                <div className="min-w-0 space-y-1">
                  <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
                    {pillar.title}
                  </h3>
                  <p className="text-[13px] leading-[1.5] text-[var(--color-text-secondary)]">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
