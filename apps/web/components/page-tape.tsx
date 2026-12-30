"use client";

import { type ReactNode, useEffect, useState } from "react";

export type Section = { id: string; label: string };

/**
 * The tape turns the corner here and runs down the page. Its marks are the
 * page's sections. It reports scroll position and never changes it.
 */
export function PageTape({ sections, children }: { sections: readonly Section[]; children: ReactNode }) {
  const [current, setCurrent] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const { id } of sections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute inset-y-0 left-0 w-3 bg-tape lg:hidden" />
      <div className="shell grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-14">
        <nav aria-label="On this page" className="hidden bg-tape text-tape-ink lg:block">
          <ol className="sticky top-0 py-10">
            {sections.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={current === id ? "location" : undefined}
                  className="group flex min-h-14 items-center gap-3 pr-3 text-base leading-tight focus-visible:-outline-offset-3 aria-[current]:font-bold"
                >
                  <i
                    aria-hidden="true"
                    className="h-[3px] w-5 shrink-0 bg-tape-ink group-aria-[current]:h-3.5 group-aria-[current]:w-9"
                  />
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="min-w-0 max-md:pl-4">{children}</div>
      </div>
    </div>
  );
}
