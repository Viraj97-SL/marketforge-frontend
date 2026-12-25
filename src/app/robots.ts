import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Do not block /_next/: Google needs its scripts and styles to render the pages.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
