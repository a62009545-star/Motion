import type { ReactNode } from "react";
import { CopyButton } from "./copy-button";

/** Code with a copy button, which gets its own row on phones so it never covers the code. */
export function CodeFrame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div data-code className="flex flex-col-reverse bg-box text-box-ink sm:flex-row sm:items-start">
      <div role="group" aria-label={label} tabIndex={0} className="code-scroll min-w-0 flex-1">
        {children}
      </div>
      <CopyButton className="self-end sm:self-auto" />
    </div>
  );
}
