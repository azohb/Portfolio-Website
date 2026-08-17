import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/content";

// Emitted as a flat sitemap.xml at build time by `output: "export"`.
export const dynamic = "force-static";

// The site is a single page — projects open as in-page modals, not routes — so
// there is exactly one URL to advertise.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, lastModified: new Date(), priority: 1 }];
}
