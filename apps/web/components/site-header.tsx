import Link from "next/link";
import { nav, site } from "@/lib/site";
import { NavLink } from "./nav-link";
import { PhoneMenu } from "./phone-menu";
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
        <PhoneMenu>
          {nav.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </PhoneMenu>
      </div>
    </header>
  );
}
