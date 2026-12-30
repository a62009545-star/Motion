import type { MetadataRoute } from "next";
import { footerNav, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = footerNav.filter((item) => item.ready && item.href.startsWith("/"));
  return [{ url: site.url }, ...pages.map((item) => ({ url: site.url + item.href }))];
}
