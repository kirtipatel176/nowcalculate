import type { Metadata, Viewport } from "next";
import { AdSense } from "@/components/adsense";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_CONFIG } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildWebsiteJsonLd } from "@/lib/seo/structured-data";
import "./globals.css";

// Keep the existing Geist typefaces available without forcing two downloads
// on system-font workspaces and devices that use their native UI fonts.
const GeistSans = localFont({
  src: "../../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  preload: false,
});
const GeistMono = localFont({
  src: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  adjustFontFallback: false,
  weight: "100 900",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: SITE_CONFIG.themeColor,
};

const adsenseClient = "ca-pub-4477770967729392";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: `${SITE_CONFIG.name} – Free Online Calculators, Converters & Tools`,
    description: SITE_CONFIG.description,
    path: "/",
  }),
  other: { "google-adsense-account": adsenseClient },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={SITE_CONFIG.language} className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[8px] focus:bg-[var(--color-primary)] focus:px-4 focus:py-2 focus:text-[14px] focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        <JsonLd data={buildWebsiteJsonLd()} />
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <AdSense client={adsenseClient} />
      </body>
    </html>
  );
}
