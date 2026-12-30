import Link from "next/link";
import { nav, site } from "@/lib/site";
import { NavLink } from "./nav-link";
import { ThemeButton } from "./theme-button";

export function SiteHeader() {
  return (
    <header>
      <div className="shell relative flex items-center gap-1 py-2">
        <Link href="/" className="tap mr-auto text-[1.3125rem] font-[850] [font-stretch:125%]">
          {site.name}
        </Link>
        <nav aria-label="Main" className="hidden gap-7 pr-4 md:flex">
          {nav.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </nav>
        <ThemeButton />
        <details className="group md:hidden">
          <summary className="tap list-none font-semibold [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Menu</span>
            <span className="hidden group-open:inline">Close</span>
          </summary>
          <nav
            aria-label="Main"
            className="absolute inset-x-0 top-full z-10 flex flex-col bg-box px-[max(5vw,1rem)] py-4 text-lead text-box-ink"
          >
            {nav.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
