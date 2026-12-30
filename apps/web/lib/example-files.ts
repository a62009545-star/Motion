import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ExampleId } from "./examples";

export const readExample = (name: string): string =>
  readFileSync(join(process.cwd(), "examples", name), "utf8").trimEnd();

export const exampleHtml = (id: ExampleId): string => readExample(`${id}.html`);
export const exampleReact = (id: ExampleId): string => readExample(`${id}.tsx`);

/** The code as you'd write it: without the function that lets this site start and stop it. */
export function exampleCode(id: ExampleId): string {
  const [before, inside] = readExample(`${id}.ts`).split("export default function run() {\n");
  const lines = inside!.replace(/\n}$/, "").split("\n").filter((line) => !line.endsWith("// site"));
  return before + lines.map((line) => line.replace(/^ {2}/, "").replace(/^return /, "")).join("\n");
}
