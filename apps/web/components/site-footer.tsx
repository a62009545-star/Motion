import { footerNav, site } from "@/lib/site";
import { NavLink } from "./nav-link";

export function SiteFooter() {
  return (
    <footer className="bg-box text-box-ink">
      <div className="shell grid gap-8 py-14 md:grid-cols-[1fr_2fr]">
        <p className="text-[1.75rem] leading-none font-[850] [font-stretch:125%]">{site.name}</p>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
            {footerNav.map((item) => (
              <li key={item.href}>
                <NavLink item={item} />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
