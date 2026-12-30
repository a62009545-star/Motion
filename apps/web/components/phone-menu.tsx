"use client";

import { type MouseEvent, type ReactNode, useRef } from "react";

/** Opens and closes without JavaScript; the script only closes it after a link is followed. */
export function PhoneMenu({ children }: { children: ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null);

  function closeAfterLink(event: MouseEvent<HTMLElement>) {
    if (event.target instanceof Element && event.target.closest("a")) menu.current?.removeAttribute("open");
  }

  return (
    <details ref={menu} className="group md:hidden">
      <summary className="tap list-none font-semibold [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Menu</span>
        <span className="hidden group-open:inline">Close</span>
      </summary>
      <nav
        aria-label="Main"
        onClick={closeAfterLink}
        className="absolute inset-x-0 top-full z-10 flex flex-col bg-box px-[max(5vw,1rem)] py-4 text-lead text-box-ink"
      >
        {children}
      </nav>
    </details>
  );
}
