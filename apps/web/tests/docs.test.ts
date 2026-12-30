// @vitest-environment happy-dom
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { transform } from "sucrase";
import ts from "typescript";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as core from "@flowmotion/core";
import * as dom from "@flowmotion/core/dom";
import * as flowReact from "@flowmotion/react";
import * as react from "react";
import { demoIds, defaults, getDemo, startCode } from "@/lib/demos";
import { docPages } from "@/lib/doc-pages";
import { readHeadings } from "@/lib/docs";
import { demoHtml, demoSource, readExample } from "@/lib/example-files";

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
const playground = demoIds.map((id) => ({
  name: `${id} in the playground`,
  lang: "ts",
  code: `${demoSource(id)}\n${startCode(id, defaults(getDemo(id).controls))}`,
  html: demoHtml(id),
}));
const quickStart = [
  { name: "quick-start.ts", lang: "ts", code: readExample("quick-start.ts"), html: readExample("quick-start.html") },
  { name: "quick-start.tsx", lang: "tsx", code: readExample("quick-start.tsx") },
];
type Program = { name: string; lang: string; code: string; html?: string };
const programs: Program[] = [...blocks, ...playground, ...quickStart];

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
    lib: ["lib.es2023.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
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

describe("every program shown on the site runs", () => {
  const modules: Record<string, unknown> = {
    "@flowmotion/core": core,
    "@flowmotion/core/dom": dom,
    "@flowmotion/react": flowReact,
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

  it.each(programs)("$name", (program) => {
    document.body.innerHTML = program.html ?? "";
    const { code } = transform(program.code, {
      transforms: ["typescript", "imports", "jsx"],
      jsxRuntime: "classic",
      production: true,
    });
    const loaded = { exports: {} };
    const load = (name: string) => modules[name] ?? expect.fail(`Unknown import ${name}`);
    new Function("require", "module", "exports", "React", code)(load, loaded, loaded.exports, react);
    vi.advanceTimersByTime(1500);
    if (program.html) expect(document.querySelector("[data-state]")).not.toBeNull();
  });

  it("shows the output that the comments promise", () => {
    const shown = blocks.filter(({ code }) => /console\.log\(.*\); \/\/ (\[.*\]|\d+|true)$/m.test(code));
    expect(shown.length).toBeGreaterThanOrEqual(4);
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
