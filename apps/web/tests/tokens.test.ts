import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

function token(name: string): [light: string, dark: string] {
  const m = css.match(new RegExp(`--${name}: light-dark\\((#\\w{6}), (#\\w{6})\\)`));
  if (!m?.[1] || !m[2]) throw new Error(`No light-dark() value for --${name}`);
  return [m[1], m[2]];
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const pairs = [
  ["ink", "page"],
  ["ink-soft", "page"],
  ["field-ink", "field"],
  ["tape-ink", "tape"],
  ["tape-ink", "stripe"],
  ["box-ink", "box"],
  ["stage-ink", "stage"],
] as const;

describe("text tokens meet WCAG AA", () => {
  it.each(pairs)("%s on %s", (fg, bg) => {
    const [fl, fd] = token(fg);
    const [bl, bd] = token(bg);
    expect(contrast(fl, bl)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(fd, bd)).toBeGreaterThanOrEqual(4.5);
  });
});
