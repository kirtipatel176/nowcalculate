export type LegalIconName =
  | "Info"
  | "Mail"
  | "ShieldCheck"
  | "FileText"
  | "TriangleAlert"
  | "Cookie"
  | "BookOpen"
  | "Sigma"
  | "FileCheck"
  | "Accessibility"
  | "Megaphone"
  | "Landmark"
  | "HeartPulse"
  | "Network"
  | "CirclePlus"
  | "Bug"
  | "CircleHelp"
  | "FileQuestion";

export interface LegalNavItem {
  id: string;
  title: string;
  href: string;
  group: "company" | "legal" | "support";
  icon: LegalIconName;
  iconColor: string;
  description: string;
}

export const LEGAL_NAVIGATION_ITEMS: readonly LegalNavItem[] = [
  // Company & Editorial
  {
    id: "about",
    title: "About Us",
    href: "/about",
    group: "company",
    icon: "Info",
    iconColor: "#2563EB",
    description: "Learn what 500tools is, how it works locally in your browser, and our mission.",
  },
  {
    id: "contact",
    title: "Contact Us",
    href: "/contact",
    group: "company",
    icon: "Mail",
    iconColor: "#0E7490",
    description: "How to reach 500tools for support, feedback, privacy, or business inquiries.",
  },
  {
    id: "editorial-policy",
    title: "Editorial Policy",
    href: "/editorial-policy",
    group: "company",
    icon: "BookOpen",
    iconColor: "#4F46E5",
    description: "How calculator content, formulas, and educational guides are researched and maintained.",
  },
  {
    id: "methodology",
    title: "Calculation Methodology",
    href: "/methodology",
    group: "company",
    icon: "Sigma",
    iconColor: "#15803D",
    description: "How 500tools selects, verifies, and tests mathematical formulas and conversions.",
  },
  {
    id: "corrections",
    title: "Accuracy & Corrections",
    href: "/corrections",
    group: "company",
    icon: "FileCheck",
    iconColor: "#0E7490",
    description: "How calculation errors are reported, investigated, tested, and publicly logged.",
  },
  // Legal & Policies
  {
    id: "privacy-policy",
    title: "Privacy Policy",
    href: "/privacy-policy",
    group: "legal",
    icon: "ShieldCheck",
    iconColor: "#2563EB",
    description: "How browser-local calculator inputs, local storage, and technical logs are handled.",
  },
  {
    id: "terms-and-conditions",
    title: "Terms & Conditions",
    href: "/terms-and-conditions",
    group: "legal",
    icon: "FileText",
    iconColor: "#7C3AED",
    description: "Terms governing access to and use of 500tools and documentation.",
  },
  {
    id: "disclaimer",
    title: "Disclaimer",
    href: "/disclaimer",
    group: "legal",
    icon: "TriangleAlert",
    iconColor: "#B45309",
    description: "General informational and educational limitations for calculator outputs.",
  },
  {
    id: "financial-disclaimer",
    title: "Financial Disclaimer",
    href: "/financial-disclaimer",
    group: "legal",
    icon: "Landmark",
    iconColor: "#15803D",
    description: "Important assumptions and limitations for loan, tax, salary, and investment tools.",
  },
  {
    id: "medical-disclaimer",
    title: "Medical Disclaimer",
    href: "/medical-disclaimer",
    group: "legal",
    icon: "HeartPulse",
    iconColor: "#DC2626",
    description: "Clinical limitations for BMI, calorie, body fat, ideal weight, and due-date tools.",
  },
  {
    id: "cookie-policy",
    title: "Cookie Policy",
    href: "/cookie-policy",
    group: "legal",
    icon: "Cookie",
    iconColor: "#EA580C",
    description: "Audit of browser local storage keys, cookies, and privacy preferences.",
  },
  {
    id: "advertising-policy",
    title: "Advertising Policy",
    href: "/advertising-policy",
    group: "legal",
    icon: "Megaphone",
    iconColor: "#9333EA",
    description: "Current monetization status, editorial independence, and future ad standards.",
  },
  {
    id: "accessibility",
    title: "Accessibility Statement",
    href: "/accessibility",
    group: "legal",
    icon: "Accessibility",
    iconColor: "#0369A1",
    description: "Accessibility features, WCAG 2.2 AA goals, and how to report barriers.",
  },
  // Support & Discovery
  {
    id: "faq",
    title: "FAQ",
    href: "/faq",
    group: "support",
    icon: "CircleHelp",
    iconColor: "#EA580C",
    description: "Answers to common questions about 500tools, privacy, and accuracy.",
  },
  {
    id: "request-calculator",
    title: "Request a Calculator",
    href: "/request-calculator",
    group: "support",
    icon: "CirclePlus",
    iconColor: "#2563EB",
    description: "Check existing calculators and prepare a request for a new calculation tool.",
  },
  {
    id: "report-error",
    title: "Report an Error",
    href: "/report-error",
    group: "support",
    icon: "Bug",
    iconColor: "#DC2626",
    description: "Report a mathematical, unit conversion, layout, or accessibility issue.",
  },
  {
    id: "sitemap",
    title: "HTML Sitemap",
    href: "/sitemap",
    group: "support",
    icon: "Network",
    iconColor: "#475569",
    description: "Browse all published calculators, categories, converters, formulas, and pages.",
  },
] as const;

export const LEGAL_PUBLIC_PATHS: readonly string[] = LEGAL_NAVIGATION_ITEMS.map(
  (item) => item.href
);

export function getLegalNavItem(id: string): LegalNavItem | undefined {
  return LEGAL_NAVIGATION_ITEMS.find((item) => item.id === id);
}
