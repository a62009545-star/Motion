import type { Metadata } from "next";
import { Playground } from "@/components/playground";
import { defaults, demoIds, demos, getDemo, startCode } from "@/lib/demos";
import { demoHtml, demoSource, readExample } from "@/lib/example-files";

export const metadata: Metadata = {
  title: "Playground",
  description: "Edit FlowMotion code, see the result as you type, and share it as a link.",
  alternates: { canonical: "/playground" },
};

const examples = (["retry", ...demoIds.filter((id) => id !== "retry")] as const).map((id) => ({
  id,
  title: demos[id].title,
  code: `${demoSource(id)}\n\n${startCode(id, defaults(getDemo(id).controls))}\n`,
  html: `${demoHtml(id)}\n`,
}));

export default function PlaygroundPage() {
  return (
    <div className="shell py-[clamp(2rem,4vw,3.5rem)]">
      <h1 className="mb-6 text-title">Playground</h1>
      <Playground examples={examples} css={readExample("examples.css")} />
    </div>
  );
}
