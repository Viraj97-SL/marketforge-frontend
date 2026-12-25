import type { Metadata } from "next";

/** The address that serves the site. marketforge.digital redirects here. */
export const SITE_URL = "https://www.marketforge.digital";
export const SITE_NAME = "MarketForge AI";

const SHARE_IMAGE = {
  url: "/images/share.jpg",
  width: 1200,
  height: 630,
  alt: "MarketForge AI: UK AI job market intelligence",
};

interface PageSeo {
  path: `/${string}`;
  title: string;
  description: string;
}

/**
 * Metadata for one page. Next.js replaces `openGraph` and `twitter` as a whole,
 * so a page that sets only some fields would lose the share image.
 */
export function pageMetadata({ path, title, description }: PageSeo): Metadata {
  const shareTitle = `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: shareTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_GB",
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [SHARE_IMAGE.url],
    },
  };
}
