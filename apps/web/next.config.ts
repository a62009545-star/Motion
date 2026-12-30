import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const config: NextConfig = { poweredByHeader: false, pageExtensions: ["ts", "tsx", "mdx"] };

// Plugins are named, not imported, because Turbopack can't take functions here.
export default createMDX({ options: { remarkPlugins: ["remark-gfm"], rehypePlugins: ["rehype-slug"] } })(config);
