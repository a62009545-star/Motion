import type { MetadataRoute } from "next";
import { docPages } from "@/lib/doc-pages";
import { footerNav, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...footerNav, ...docPages].map(({ href }) => href).filter((href) => href.startsWith("/"));
  return ["", ...new Set(pages)].map((href) => ({ url: site.url + href }));
}
