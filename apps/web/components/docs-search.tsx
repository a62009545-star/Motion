"use client";

import { useRouter } from "next/navigation";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import type { SearchEntry } from "@/lib/docs";
import { search } from "@/lib/search";

export function DocsSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<SearchEntry[] | "loading" | "failed">("loading");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const id = useId();

  function open() {
    dialog.current?.showModal();
    input.current?.select();
    if (Array.isArray(entries)) return;
    fetch("/search.json")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(response.statusText))))
      .then(setEntries, () => setEntries("failed"));
  }

  const latest = useRef(open);
  useEffect(() => {
    latest.current = open;
  });
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else latest.current();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const results = Array.isArray(entries) ? search(entries, query) : [];

  function go(entry: SearchEntry | undefined) {
    if (!entry) return;
    dialog.current?.close();
    router.push(entry.href);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      go(results[active]);
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && results.length > 0) {
      event.preventDefault();
      setActive((active + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
    }
  }

  const message =
    entries === "failed"
      ? "Search didn't load. Check your connection and open it again."
      : entries === "loading"
        ? "Loading…"
        : query.trim() === ""
          ? "Search every docs page by word."
          : results.length === 0
            ? `Nothing matches "${query}". Try a shorter word.`
            : `${results.length} ${results.length === 1 ? "result" : "results"}`;

  return (
    <>
      <button
        type="button"
        data-needs-js
        onClick={open}
        aria-keyshortcuts="Control+K Meta+K"
        className="tap min-w-60 justify-between gap-6 border-2 border-current px-4 font-semibold transition-colors duration-(--hover) hover:bg-ink hover:text-page"
      >
        Search the docs
        <kbd className="font-sans font-normal">Ctrl/⌘ K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search the docs"
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className="mx-auto mt-[10vh] w-[min(40rem,92vw)] bg-page text-ink backdrop:bg-box/70"
      >
        <div className="border-3 border-ink">
          <div className="flex bg-tape text-tape-ink">
            <input
              ref={input}
              type="text"
              role="combobox"
              aria-label="Search the docs"
              aria-expanded={results.length > 0}
              aria-controls={`${id}-list`}
              aria-activedescendant={results.length > 0 ? `${id}-${active}` : undefined}
              aria-autocomplete="list"
              autoComplete="off"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              className="min-h-14 min-w-0 flex-1 px-4 text-lead focus-visible:-outline-offset-6"
            />
            <button type="button" onClick={() => dialog.current?.close()} className="tap px-4 font-semibold focus-visible:-outline-offset-6">
              Close
            </button>
          </div>
          <p role="status" className="px-4 py-3 text-ink-soft">{message}</p>
          <ul id={`${id}-list`} role="listbox" aria-label="Results" className="max-h-[55vh] overflow-y-auto">
            {results.map((entry, i) => (
              <li
                key={entry.href}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                onClick={() => go(entry)}
                onPointerMove={() => setActive(i)}
                className="cursor-pointer px-4 py-2 aria-selected:bg-ink aria-selected:text-page"
              >
                <span className="font-semibold">{entry.title}</span>
                {entry.title !== entry.page && <span> in {entry.page}</span>}
                <span className="block truncate">{entry.body}</span>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
