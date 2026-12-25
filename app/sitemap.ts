import type { MetadataRoute } from "next";
import { getRoulettes } from "@/lib/db";
import { CATEGORIES, SITE_URL } from "@/lib/site";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/submit", ...Object.keys(CATEGORIES).map((c) => `/c/${c}`), ...(await getRoulettes()).map((r) => `/r/${r.slug}`)];
  return paths.map((p) => ({ url: SITE_URL + p }));
}
