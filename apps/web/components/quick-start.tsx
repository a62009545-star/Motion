import Link from "next/link";
import { demos, type DemoId } from "@/lib/demos";
import { readExample } from "@/lib/example-files";
import { site } from "@/lib/site";
import { CodeBlock } from "./code";
import { ExampleFile } from "./example-file";
import { InstallCommand } from "./install-command";

export function QuickStart() {
  return (
    <section id="quick-start" className="pb-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">Start in three steps</h2>
      <ol className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10">
        <li>
          <h3 className="mb-3">1. Install it</h3>
          {!site.published && <p className="mb-3">Not on npm yet. For now, open the playground or build it from source.</p>}
          <InstallCommand command={site.install} />
        </li>
        <li>
          <h3 className="mb-3">2. Say what each event looks like</h3>
          <ExampleFile name="quick-start.ts" part={0} />
        </li>
        <li>
          <h3 className="mb-3">3. Draw it on your page</h3>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
            <CodeBlock code={readExample("quick-start.html")} lang="html" label="HTML" />
            <ExampleFile name="quick-start.ts" part={1} />
          </div>
        </li>
      </ol>
      <Link href="/docs/quick-start" className="tap mt-8 bg-box px-5 font-semibold text-box-ink">
        Read the quick start
      </Link>
    </section>
  );
}

const picks: DemoId[] = ["retry", "views", "replay"];

export function ExamplesPreview() {
  return (
    <section id="examples" className="pb-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">Start from an example</h2>
      <ul className="mt-8">
        {picks.map((id) => (
          <li key={id} className="border-t border-rule last:border-b">
            <Link href={`/playground#example=${id}`} className="group block py-5">
              <span className="text-xl font-bold underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-(--hover) group-hover:decoration-current">
                {demos[id].title}
              </span>
              <span className="mt-1 block max-w-[42em] text-ink-soft">{demos[id].text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/examples" className="tap bg-box px-5 font-semibold text-box-ink">See every example</Link>
        <a href={site.repo} className="tap border-2 border-current px-5 font-semibold">View the code on GitHub</a>
      </div>
    </section>
  );
}
