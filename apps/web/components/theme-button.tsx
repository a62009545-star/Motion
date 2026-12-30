"use client";

export function ThemeButton() {
  function toggle() {
    const root = document.documentElement;
    const dark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the choice then lasts until the page closes.
    }
  }

  return (
    <button
      type="button"
      data-needs-js
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      className="tap justify-center md:-mr-2.5"
    >
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M11 2a9 9 0 0 1 0 18z" fill="currentColor" />
      </svg>
    </button>
  );
}
