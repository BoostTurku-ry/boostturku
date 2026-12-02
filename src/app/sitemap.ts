import type { MetadataRoute } from "next";
import { applicationKinds, isOpenOnly, type ApplicationKind } from "@/content/applications";
import { programDetails } from "@/content/programs";
import { getPublishedPosts } from "@/lib/blog";

const BASE = "https://www.boostturku.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/programs", "/events", "/alumni", "/boosther", "/get-involved", "/contact", "/blog", "/privacy", "/privacy/members"];
  return [
    ...pages.map((p) => ({ url: `${BASE}${p}` })),
    ...programDetails.map((p) => ({ url: `${BASE}/programs/${p.slug}` })),
    ...(Object.keys(applicationKinds) as ApplicationKind[]).filter((k) => !isOpenOnly(k)).map((kind) => ({ url: `${BASE}/apply/${kind}` })),
    ...(await getPublishedPosts()).map((p) => ({ url: `${BASE}/blog/${p.slug}`, lastModified: p.published_at })),
  ];
}
