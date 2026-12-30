import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { Playground } from "@/components/playground";
import { exampleIds, examples } from "@/lib/examples";
import { exampleCode, exampleHtml, readExample } from "@/lib/example-files";

export const metadata: Metadata = {
  title: "Playground",
  description: "Edit FlowMotion code, see the result as you type, and share it as a link.",
  alternates: { canonical: "/playground" },
};

const items = exampleIds.map((id) => ({
  id,
  title: examples[id].title,
  code: `${exampleCode(id)}\n`,
  html: `${exampleHtml(id)}\n`,
}));
const css = readFileSync(join(process.cwd(), "node_modules/flowmotion/ui.css"), "utf8") + readExample("examples.css");

export default function PlaygroundPage() {
  return (
    <div className="shell py-[clamp(2rem,4vw,3.5rem)]">
      <h1 className="mb-6 text-title">Playground</h1>
      <Playground examples={items} css={css} />
    </div>
  );
}
