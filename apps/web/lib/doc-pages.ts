export type DocPage = { slug: string; href: string; file: string; title: string; description: string };

const page = (slug: string, title: string, description: string): DocPage => ({
  slug,
  href: slug ? `/docs/${slug}` : "/docs",
  file: slug || "installation",
  title,
  description,
});

export const docPages: readonly DocPage[] = [
  page("", "Installation", "What to install, and what you need first."),
  page("quick-start", "Quick start", "Draw your first request in three steps, with TypeScript or React."),
  page("concepts", "Concepts", "Logs, scenes, players, pace and motion, and the one rule behind them."),
  page("react", "React guide", "Components and hooks, server rendering, and drawing your own controls."),
  page("api", "API reference", "Every function, option and type in both packages."),
  page("planned", "Planned", "What isn't built yet, and what FlowMotion won't do."),
];
