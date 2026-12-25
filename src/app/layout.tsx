import type { Metadata } from "next";
import { Inter, JetBrains_Mono, IBM_Plex_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import { pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { Nav } from "@/components/layout/nav";
import { Footer } from "@/components/layout/footer";
import { Analytics } from "@vercel/analytics/next";

// Self-hosted via next/font (no Google Fonts runtime request, no CLS from a
// late-swapping @import). Newsreader is for the editorial band headings
// (Stage 3) — loaded now so it's cached before that lands.
const inter = Inter({ subsets: ["latin"], weight: ["300","400","500","600","700","800","900"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400","500","600"], variable: "--font-jetbrains-mono", display: "swap" });
const ibmPlexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400","500","600","700"], variable: "--font-ibm-plex-sans", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], weight: ["400","500"], style: ["normal","italic"], variable: "--font-newsreader", display: "swap" });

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
    <html lang="en-GB" className={`${inter.variable} ${jetbrainsMono.variable} ${ibmPlexSans.variable} ${newsreader.variable}`}>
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
