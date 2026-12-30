import { readFileSync } from "node:fs";
import { join } from "node:path";
import GithubSlugger from "github-slugger";
import { docPages, type DocPage } from "./doc-pages";

export type Heading = { level: 2 | 3; text: string; id: string; body: string };

export const readDoc = ({ file }: DocPage): string =>
  readFileSync(join(process.cwd(), "content/docs", `${file}.mdx`), "utf8");

/** A page's headings with the plain text under each one, for the contents list and search. */
export function readHeadings(page: DocPage): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let inCode = false;
  for (const line of readDoc(page).split("\n")) {
    if (line.startsWith("```")) inCode = !inCode;
    const match = !inCode && line.match(/^(##|###) (.+)$/);
    if (match) {
      const text = match[2]!.replace(/`/g, "");
      headings.push({ level: match[1]!.length as 2 | 3, text, id: slugger.slug(text), body: "" });
    } else if (!inCode && headings.length > 0 && !/^(```|<|import |\| ---)/.test(line)) {
      headings.at(-1)!.body += ` ${line.replace(/[`*|]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")}`;
    }
  }
  return headings.map((heading) => ({ ...heading, body: heading.body.replace(/\s+/g, " ").trim() }));
}

export type SearchEntry = { href: string; page: string; title: string; body: string };

export const searchEntries = (): SearchEntry[] =>
  docPages.flatMap((page) => [
    { href: page.href, page: page.title, title: page.title, body: page.description },
    ...readHeadings(page).map(({ id, text, body }) => ({ href: `${page.href}#${id}`, page: page.title, title: text, body })),
  ]);
