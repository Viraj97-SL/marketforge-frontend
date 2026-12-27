import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { Nav } from "@/components/layout/nav";
import { Footer } from "@/components/layout/footer";
import { Analytics } from "@vercel/analytics/next";

// Self-hosted variable fonts, committed in ./fonts, so builds never call Google Fonts.
// Weight ranges match what the design uses. Only Inter is preloaded: it is the one
// family every page shows on its first screen; the others load when a page uses them.
const inter = localFont({ src: "./fonts/inter-latin-wght-normal.woff2", weight: "300 900", style: "normal", variable: "--font-inter", display: "swap" });
const jetbrainsMono = localFont({ src: "./fonts/jetbrains-mono-latin-wght-normal.woff2", weight: "400 600", style: "normal", variable: "--font-jetbrains-mono", display: "swap", preload: false });
const schibstedGrotesk = localFont({ src: "./fonts/schibsted-grotesk-latin-wght-normal.woff2", weight: "400 900", style: "normal", variable: "--font-schibsted-grotesk", display: "swap", preload: false });
const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-latin-wght-normal.woff2", weight: "400 500", style: "normal" },
    { path: "./fonts/newsreader-latin-wght-italic.woff2", weight: "400 500", style: "italic" },
  ],
  variable: "--font-newsreader", display: "swap", preload: false, adjustFontFallback: "Times New Roman",
});

const TITLE = "MarketForge AI: UK AI Job Market Intelligence";
const DESCRIPTION =
  "UK AI and machine learning hiring trends, salary benchmarks, skill demand and visa sponsorship, collected from job postings by AI agents and updated twice a week.";
const HOME = pageMetadata({ path: "/", title: TITLE, description: DESCRIPTION });

export const metadata: Metadata = {
  ...HOME,
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${SITE_NAME}` },
  openGraph: { ...HOME.openGraph, title: TITLE },
  twitter: { ...HOME.twitter, title: TITLE },
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description: DESCRIPTION,
      inLanguage: "en-GB",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${inter.variable} ${jetbrainsMono.variable} ${schibstedGrotesk.variable} ${newsreader.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-bg text-t1 font-sans antialiased">
        <Nav />
        <main className="relative">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
