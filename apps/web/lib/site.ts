export const site = {
  name: "FlowMotion",
  description:
    "An open-source TypeScript animation engine that turns live events into motion you can pause, rewind and replay.",
  repo: "https://github.com/a62009545-star/Motion",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Unconfirmed: the package isn't published yet. Check against packages/core before launch. */
  install: "npm install @flowmotion/core",
} as const;

export type NavItem = { label: string; href: string; ready: boolean };

/** Items with `ready: false` render as plain text, so nothing links to a missing page. */
export const nav: readonly NavItem[] = [
  { label: "Docs", href: "/docs", ready: false },
  { label: "Examples", href: "/examples", ready: false },
  { label: "Playground", href: "/playground", ready: false },
  { label: "Compare", href: "/compare", ready: false },
  { label: "GitHub", href: site.repo, ready: true },
];

export const footerNav: readonly NavItem[] = [
  ...nav,
  { label: "Easing and springs", href: "/easing", ready: false },
  { label: "Benchmarks", href: "/benchmarks", ready: false },
  { label: "Changelog", href: "/changelog", ready: false },
];
