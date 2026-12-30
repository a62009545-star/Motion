"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { docPages } from "@/lib/doc-pages";

export function DocsNav() {
  const path = usePathname();
  return (
    <nav aria-label="Docs">
      <ol>
        {docPages.map(({ href, title }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="group flex min-h-12 items-center gap-3 pr-3 leading-tight focus-visible:-outline-offset-3 aria-[current]:font-bold"
            >
              <i
                aria-hidden="true"
                className="h-[3px] w-5 shrink-0 bg-current group-aria-[current]:h-3.5 group-aria-[current]:w-9"
              />
              {title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The same list for small screens. The key closes it after a link is followed. */
export function DocsMenu() {
  const path = usePathname();
  return (
    <details key={path} className="lg:hidden">
      <summary className="tap border-2 border-current px-4 font-semibold">Docs pages</summary>
      <DocsNav />
    </details>
  );
}
