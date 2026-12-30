import type { DemoId } from "@/lib/demos";
import { demoHtml, demoSource } from "@/lib/example-files";
import { Highlighted } from "./code";
import { Demo } from "./demo";

/** Shows a demo with the code from its own file. */
export function Example({ id }: { id: DemoId }) {
  return <Demo id={id} html={demoHtml(id)} source={<Highlighted code={demoSource(id)} lang="ts" />} />;
}
