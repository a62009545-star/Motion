/**
 * Runs every test and prints a run for apps/web/lib/benchmarks.ts.
 * Needs Playwright and Chromium. Close everything else first.
 */
import { build } from "esbuild";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { cpus } from "node:os";
import { gzipSync } from "node:zlib";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const COUNT = 1000;
const RUNS = 10;
const WINDOW = 1000;

const libraries = [
  { name: "FlowMotion", file: "flowmotion", pkg: "@flowmotion/core", external: [] },
  { name: "GSAP", file: "gsap", pkg: "gsap", external: [] },
  { name: "Motion", file: "motion", pkg: "motion", external: [] },
  { name: "Anime.js", file: "anime", pkg: "animejs", external: [] },
  { name: "React Spring", file: "react-spring", pkg: "@react-spring/web", external: ["react", "react-dom"] },
];

async function bundle(folder: string, file: string, external: string[] = []) {
  const path = [`${folder}/${file}.ts`, `${folder}/${file}.tsx`].find((p) => existsSync(new URL(p, import.meta.url)))!;
  const result = await build({
    entryPoints: [new URL(path, import.meta.url).pathname],
    bundle: true,
    minify: true,
    write: false,
    external,
    format: external.length > 0 ? "esm" : "iife",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  return result.outputFiles[0]!.text;
}

const median = (values: number[]) => {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(middle)]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
};
const round = (value: number) => Number(value.toPrecision(3));

const results: Record<string, Record<string, number | null>> = { size: {}, start: {}, frame: {}, seek: {} };
const versions: Record<string, string> = {};
const code: Record<string, string> = {};
for (const { name, file, pkg, external } of libraries) {
  results.size![name] = round(gzipSync(await bundle("size", file, external), { level: 9 }).length / 1000);
  versions[name] = JSON.parse(readFileSync(new URL(`node_modules/${pkg}/package.json`, import.meta.url), "utf8")).version;
  code[name] = await bundle("src", file);
}

const browser = await chromium.launch();
const samples: Record<string, Record<string, number[]>> = { start: {}, frame: {}, seek: {} };
const html = `<!doctype html><style>.dot{position:absolute;width:8px;height:8px;background:#000}</style><div id="host"></div>`;

/** Returns a function that reads the page's total script time in milliseconds. */
async function scriptTime(page: any) {
  const session = await page.context().newCDPSession(page);
  await session.send("Performance.enable");
  return async (): Promise<number> => {
    const { metrics } = await session.send("Performance.getMetrics");
    return metrics.find((m: { name: string }) => m.name === "ScriptDuration").value * 1000;
  };
}

async function sample(name: string, test: (page: any) => Promise<Record<string, number>>) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  await page.setContent(html);
  await page.addScriptTag({ content: code[name] });
  for (const [id, value] of Object.entries(await test(page))) (samples[id]![name] ??= []).push(value);
  await context.close();
}

for (let run = 0; run < RUNS; run++) {
  const order = libraries.map((library) => ({ library, key: Math.random() })).toSorted((a, b) => a.key - b.key);
  for (const { library } of order) {
    await sample(library.name, async (page) => {
      const read = await scriptTime(page);
      const start = await page.evaluate(([n, ms]: number[]) => window.bench.start(n!, ms!), [COUNT, WINDOW * 5]);
      await page.waitForTimeout(300);
      const before = await read();
      const frames = await page.evaluate(
        (ms: number) =>
          new Promise<number>((resolve) => {
            const from = performance.now();
            let count = 0;
            const tick = () => (count++, performance.now() - from < ms ? requestAnimationFrame(tick) : resolve(count));
            requestAnimationFrame(tick);
          }),
        WINDOW,
      );
      return { start, frame: ((await read()) - before) / frames };
    });
    if (library.name !== "React Spring") {
      await sample(library.name, async (page) => {
        const read = await scriptTime(page);
        let before = 0;
        let ready = () => {};
        const reading = new Promise<void>((resolve) => (ready = resolve));
        // The page waits for this, so setting up and warming up aren't counted.
        await page.exposeFunction("benchReady", async () => {
          before = await read();
          ready();
        });
        await page.evaluate((n: number) => window.bench.seek(n, 100), COUNT);
        await reading;
        return { seek: ((await read()) - before) / 100 };
      });
    }
  }
}

for (const id of ["start", "frame", "seek"]) {
  for (const { name } of libraries) {
    const values = samples[id]![name];
    results[id]![name] = values ? round(median(values)) : null;
    if (values) console.error(id, name, "median", round(median(values)), "range", round(Math.min(...values)), round(Math.max(...values)));
  }
}
console.log(
  JSON.stringify(
    {
      date: new Date().toISOString().slice(0, 10),
      device: `${cpus().length}-core ${cpus()[0]!.model.trim()}`,
      browser: `Chromium ${browser.version()}, headless`,
      versions,
      results,
    },
    null,
    2,
  ),
);
await browser.close();
