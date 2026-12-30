import type { ExampleId } from "@/lib/examples";
import { exampleCode, exampleHtml, exampleReact } from "@/lib/example-files";
import { CodeBlock } from "./code";
import { Live } from "./live";
import { Tabs } from "./tabs";

/** A live example beside the files it runs from. */
export function Example({ id }: { id: ExampleId }) {
  return (
    <div className="@container">
      <div className="grid grid-cols-[minmax(0,1fr)] @[52rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Live id={id} html={exampleHtml(id)} />
        <Tabs labels={["JavaScript", "HTML", "React"]}>
          <CodeBlock code={exampleCode(id)} lang="ts" label="JavaScript" />
          <CodeBlock code={exampleHtml(id)} lang="html" label="HTML" />
          <CodeBlock code={exampleReact(id)} lang="tsx" label="React" />
        </Tabs>
      </div>
    </div>
  );
}
