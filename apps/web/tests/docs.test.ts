// @vitest-environment happy-dom
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { transform } from "sucrase";
import ts from "typescript";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as flowmotion from "flowmotion";
import * as flowReact from "flowmotion/react";
import * as ui from "flowmotion/ui";
import * as react from "react";
import { renderToString } from "react-dom/server";
import { docPages } from "@/lib/doc-pages";
import { readHeadings } from "@/lib/docs";
import { exampleCode, exampleHtml, exampleReact, readExample } from "@/lib/example-files";
import { exampleIds } from "@/lib/examples";

const root = process.cwd();
const folder = join(root, "content/docs");
const pages = readdirSync(folder).map((file) => ({ file, text: readFileSync(join(folder, file), "utf8") }));

const blocks = pages.flatMap(({ file, text }) =>
  [...text.matchAll(/```(tsx?)\n([\s\S]*?)```/g)].map(([, lang, code], i) => ({
    name: `${file} block ${i + 1}`,
    lang: lang!,
    code: code!,
  })),
);
const shown = exampleIds.flatMap((id) => [
  { name: `${id} example`, lang: "ts", code: exampleCode(id) },
  { name: `${id} example in React`, lang: "tsx", code: exampleReact(id) },
]);
const quickStart = ["ts", "tsx"].map((lang) => ({ name: `quick-start.${lang}`, lang, code: readExample(`quick-start.${lang}`) }));

type Program = { name: string; lang: string; code: string };
const programs: Program[] = [...blocks, ...shown, ...quickStart];

it("finds every TypeScript block", () => {
  const opened = pages.flatMap(({ text }) => text.match(/^```tsx?$/gm) ?? []);
  expect(blocks).toHaveLength(opened.length);
  expect(blocks.length).toBeGreaterThan(0);
});

it("type-checks every program shown on the site", () => {
  const files = new Map(programs.map(({ lang, code }, i) => [join(root, `tests/shown-${i}.${lang}`), code]));
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    moduleDetection: ts.ModuleDetectionKind.Force,
    target: ts.ScriptTarget.ES2022,
    lib: ["lib.es2023.d.ts", "lib.es2024.promise.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (path) => files.has(path) || fileExists(path);
  host.readFile = (path) => files.get(path) ?? readFile(path);
  host.getSourceFile = (path, ...rest) => {
    const code = files.get(path);
    return code === undefined ? getSourceFile(path, ...rest) : ts.createSourceFile(path, code, ts.ScriptTarget.ES2022, true);
  };
  const problems = ts.getPreEmitDiagnostics(ts.createProgram([...files.keys()], options, host)).map(({ file, messageText }) => {
    const index = [...files.keys()].indexOf(file?.fileName ?? "");
    return `${programs[index]?.name}: ${ts.flattenDiagnosticMessageText(messageText, " ")}`;
  });
  expect(problems).toEqual([]);
}, 30_000);

/** Everything the programs can point at. */
const page = [...exampleIds.map(exampleHtml), readExample("quick-start.html")].join("");

describe("every program shown on the site runs", () => {
  const modules: Record<string, unknown> = {
    flowmotion,
    "flowmotion/react": flowReact,
    "flowmotion/ui": ui,
    react,
  };
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "log").mockImplementation(() => {});
    return () => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    };
  });

  it.each(programs)("$name", async (program) => {
    document.body.innerHTML = page;
    const { code } = transform(program.code, {
      transforms: ["typescript", "imports", "jsx"],
      jsxRuntime: "classic",
      production: true,
    });
    const loaded = { exports: {} };
    const load = (name: string) => modules[name] ?? expect.fail(`Unknown import ${name}`);
    // Async, because a program can use await at its top level.
    const run = new Function("require", "module", "exports", "React", `return (async () => {${code}})()`) as (...args: unknown[]) => Promise<void>;
    const running = run(load, loaded, loaded.exports, react);
    await vi.advanceTimersByTimeAsync(5000);
    await running;
    for (const part of Object.values(loaded.exports) as react.FunctionComponent<object>[]) {
      expect(renderToString(react.createElement(part, { show: true, names: ["A"], title: "A" } as object))).toContain("<");
    }
  });

  it("shows the output that the comments promise", () => {
    const shown = blocks.filter(({ code }) => /console\.log\(.*\); \/\/ (\[.*\]|\d+|true)$/m.test(code));
    expect(shown.length).toBeGreaterThanOrEqual(2);
    for (const { code } of shown) {
      const log = vi.mocked(console.log).mockClear();
      const { code: js } = transform(code, { transforms: ["typescript", "imports"] });
      new Function("require", "exports", js)((name: string) => modules[name], {});
      const expected = [...code.matchAll(/console\.log\(.*\); \/\/ (.*)$/gm)].map((match) => match[1]);
      expect(log.mock.calls.map(([value]) => JSON.stringify(value).replaceAll(",", ", "))).toEqual(expected);
    }
  });
});

describe("links in the docs", () => {
  const targets = new Set(["/playground", "/compare", "/easing", "/examples"]);
  for (const page of docPages) {
    targets.add(page.href);
    for (const { id } of readHeadings(page)) targets.add(`${page.href}#${id}`);
  }
  it("go to pages and headings that exist", () => {
    for (const page of docPages) {
      const { text } = pages.find(({ file }) => file === `${page.file}.mdx`)!;
      for (const [, link] of text.matchAll(/\]\(([/#][^)]*)\)/g)) {
        expect(targets, `${page.title} links to ${link}`).toContain(link!.startsWith("#") ? page.href + link : link);
      }
    }
  });
});
