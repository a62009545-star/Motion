"use client";

import { useState } from "react";

const labels = { idle: "Copy", copied: "Copied", failed: "Select it" } as const;

export function InstallCommand({ command }: { command: string }) {
  const [state, setState] = useState<keyof typeof labels>("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }

  return (
    <div className="flex min-h-13 items-center justify-between gap-3 bg-box pl-4 text-box-ink">
      <code className="py-2 font-mono text-[0.9375rem] leading-snug select-all">{command}</code>
      <button
        type="button"
        data-needs-js
        onClick={copy}
        aria-live="polite"
        className="tap m-1 w-24 shrink-0 justify-center bg-tape font-semibold text-tape-ink transition-colors duration-(--hover) hover:bg-field"
      >
        {labels[state]}
      </button>
    </div>
  );
}
