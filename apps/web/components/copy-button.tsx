"use client";

import { useState } from "react";

const labels = { idle: "Copy", copied: "Copied", failed: "Select it" } as const;

type CopyButtonProps = { text?: string | (() => string | Promise<string>); label?: string; className?: string };

/** Copies `text`, or the code shown beside it. */
export function CopyButton({ text, label = labels.idle, className = "" }: CopyButtonProps) {
  const [state, setState] = useState<keyof typeof labels>("idle");

  async function copy(button: HTMLElement) {
    try {
      const blocks = [...(button.closest("[data-code]")?.querySelectorAll("pre") ?? [])].filter((el) => el.checkVisibility());
      const shown = blocks.map((block) => block.textContent.trim()).join("\n\n");
      await navigator.clipboard.writeText(typeof text === "function" ? await text() : (text ?? shown));
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button
      type="button"
      data-needs-js
      onClick={(event) => copy(event.currentTarget)}
      aria-live="polite"
      className={`tap min-w-24 shrink-0 justify-center bg-tape px-3 font-semibold text-tape-ink transition-colors duration-(--hover) hover:bg-field ${className}`}
    >
      {state === "idle" ? label : labels[state]}
    </button>
  );
}
