import type { ReactNode } from "react";
import { DocsMenu, DocsNav } from "@/components/docs-nav";
import { DocsSearch } from "@/components/docs-search";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute inset-y-0 left-0 w-3 bg-tape lg:hidden" />
      <div className="shell grid grid-cols-[minmax(0,1fr)] max-md:pl-9 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-12">
        <div className="hidden bg-tape text-tape-ink lg:block">
          <div className="sticky top-0 py-10">
            <DocsNav />
          </div>
        </div>
        <div className="min-w-0 pt-6 pb-20 lg:pt-10">
          <div className="mb-8 flex flex-wrap items-start gap-3">
            <DocsSearch />
            <DocsMenu />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
