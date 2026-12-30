import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { DemoId } from "./demos";

export const readExample = (name: string): string =>
  readFileSync(join(process.cwd(), "examples", name), "utf8").trimEnd();

/** A demo's source with the import its last lines need. */
export const demoSource = (id: DemoId): string =>
  readExample(`${id}.ts`)
    .replace(/^(import [^;]+;)\n/, '$1\nimport { mount } from "@flowmotion/core/dom";\n')
    .replace("export function", "function");

export const demoHtml = (id: DemoId): string => readExample(`${id}.html`);
