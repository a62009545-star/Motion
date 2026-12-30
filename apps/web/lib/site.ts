export const site = {
  name: "FlowMotion",
  description:
    "An open-source TypeScript animation engine that turns live events into motion you can pause, rewind and replay.",
  repo: "https://github.com/a62009545-star/Motion",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  install: "npm install @flowmotion/core",
  /** Set to true once the package is on npm. */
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
