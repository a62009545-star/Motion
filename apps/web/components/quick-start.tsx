import Link from "next/link";
import { readExample } from "@/lib/example-files";
import { site } from "@/lib/site";
import { CodeBlock } from "./code";
import { InstallCommand } from "./install-command";
import { Tabs } from "./tabs";

export function QuickStart() {
  return (
    <section id="quick-start" className="pb-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">Start in two steps</h2>
      <ol className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10">
        <li>
          <h3 className="mb-3">1. Install it</h3>
          {!site.published && <p className="mb-3">Not on npm yet. For now, open the playground or build it from source.</p>}
          <InstallCommand command={site.install} />
        </li>
        <li>
          <h3 className="mb-3">2. Point at something and move it</h3>
          <Tabs labels={["JavaScript", "HTML", "React"]}>
            <CodeBlock code={readExample("quick-start.ts")} lang="ts" label="JavaScript" />
            <CodeBlock code={readExample("quick-start.html")} lang="html" label="HTML" />
            <CodeBlock code={readExample("quick-start.tsx")} lang="tsx" label="React" />
          </Tabs>
        </li>
      </ol>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/docs/quick-start" className="tap bg-box px-5 font-semibold text-box-ink">Read the quick start</Link>
        <Link href="/playground" className="tap border-2 border-current px-5 font-semibold">Try it in the playground</Link>
      </div>
    </section>
  );
}
