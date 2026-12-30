import Link from "next/link";
import type { NavItem } from "@/lib/site";

export function NavLink({ item }: { item: NavItem }) {
  if (!item.ready) return <span className="tap">{item.label}</span>;
  return (
    <Link
      href={item.href}
      className="tap underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-(--hover) hover:decoration-current"
    >
      {item.label}
    </Link>
  );
}
