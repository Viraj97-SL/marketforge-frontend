import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// /research is left out while its content is not backed by collected data (see its metadata).
const PATHS = ["/", "/market", "/jobs", "/skills", "/salary", "/career"];

// No lastModified: we do not track it, and Google stops trusting a date that is always "now".
export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: new URL(path, SITE_URL).toString() }));
}
