import { readFile } from "node:fs/promises";
import { libraries, rows } from "../lib/compare.ts";

const facts = rows.flatMap((row) =>
  libraries.flatMap(({ key, name }) => {
    const f = row[key];
    return f ? [{ ...f, where: `${name}, ${row.topic}` }] : [];
  }),
);
const texts = new Map<string, Promise<string>>();
const ours = "https://github.com/a62009545-star/Motion/blob/HEAD/";
const load = (url: string) => {
  // Our own files are checked as they are here, not as they were last pushed.
  if (url.startsWith(ours)) return readFile(new URL(`../../../${url.slice(ours.length)}`, import.meta.url), "utf8");
  let text = texts.get(url);
  if (!text) {
    text = fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))));
    texts.set(url, text);
  }
  return text;
};

const problems = (
  await Promise.all(
    facts.map(async ({ where, source, proof }) => {
      try {
        return (await load(source)).includes(proof) ? null : `${where}: "${proof}" is not in ${source}`;
      } catch (error) {
        return `${where}: ${source} failed (${error instanceof Error ? error.message : error})`;
      }
    }),
  )
).filter((p) => p !== null);

for (const p of problems) console.error(p);
console.log(`${facts.length - problems.length} of ${facts.length} facts confirmed from ${texts.size} files`);
if (problems.length > 0) process.exitCode = 1;
