import { readExample } from "@/lib/example-files";
import { CodeBlock } from "./code";

/** Shows a real file from examples/, or one part of it when the file is divided with `// ---`. */
export function ExampleFile({ name, part }: { name: string; part?: number }) {
  const source = readExample(name);
  const code = part === undefined ? source.replace(/^\/\/ ---\n/gm, "\n") : source.split("// ---\n")[part]!.trimEnd();
  return <CodeBlock code={code} lang={name.split(".").at(-1)!} label={name} />;
}
