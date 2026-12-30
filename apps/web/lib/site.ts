/** Vercel sets this by itself. Other hosts need NEXT_PUBLIC_SITE_URL. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site = {
  name: "FlowMotion",
  description:
    "A small open-source animation library. Move anything on a web page with one line of code, in plain HTML or React.",
  repo: "https://github.com/a62009545-star/Motion",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "http://localhost:3000"),
  install: "npm install flowmotion",
  /** Set to true once the package is on npm. Every "not on npm yet" on the site goes away. */
  published: false as boolean,
} as const;

export type NavItem = { label: string; href: string };

export const nav: readonly NavItem[] = [
  { label: "Docs", href: "/docs" },
  { label: "Examples", href: "/examples" },
  { label: "Playground", href: "/playground" },
  { label: "Compare", href: "/compare" },
  { label: "GitHub", href: site.repo },
];

export const footerNav: readonly NavItem[] = [
  ...nav,
  { label: "Easing and springs", href: "/easing" },
  { label: "Benchmarks", href: "/benchmarks" },
  { label: "Changelog", href: "/changelog" },
];
