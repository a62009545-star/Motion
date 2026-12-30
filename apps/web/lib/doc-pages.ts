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
  page("quick-start", "Quick start", "Move your first element, in plain HTML or in React."),
  page("animate", "Animating", "Values, timing, springs, lists and timelines."),
  page("effects", "Effects and triggers", "Ready-made effects, and motion that starts on hover, press or scroll."),
  page("ui", "UI parts", "Modal, dropdown, tabs, accordion and toast."),
  page("react", "React", "Components and a hook for enter, exit, hover and more."),
  page("api", "API reference", "Every function and option."),
  page("planned", "Planned", "What isn't built yet, and known limits."),
];
