import type { ReactNode } from "react";

/** Wide tables scroll inside this box, by touch or keyboard, so the page never does. */
export function ScrollTable({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-8">
      <p className="mb-2 font-semibold lg:hidden">Scroll the table sideways to see every library.</p>
      <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto">
        {children}
      </div>
    </div>
  );
}
