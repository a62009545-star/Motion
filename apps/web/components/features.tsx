import Link from "next/link";
import { exampleHtml } from "@/lib/example-files";
import { type ExampleId, examples } from "@/lib/examples";
import { Example } from "./example";
import { Live } from "./live";

const shown = ["list", "receipt", "hover", "reveal", "move"] satisfies ExampleId[];
const parts = ["modal", "dropdown", "tabs", "accordion", "toast"] satisfies ExampleId[];

export function Features() {
  return (
    <section id="features" className="pt-[clamp(3rem,7vw,6rem)] pb-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">What you can do with it</h2>
      <p className="mt-5 max-w-[36em] text-lead">Each example runs from the code beside it, so you can copy it as it is.</p>
      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-[clamp(3rem,6vw,5rem)]">
        {shown.map((id) => (
          <div key={id}>
            <h3 className="text-[1.5rem]">{examples[id].title}</h3>
            <p className="mt-1 mb-5 max-w-[40em] text-ink-soft">{examples[id].text}</p>
            <Example id={id} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function Parts() {
  return (
    <section id="parts" className="pb-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">Parts you don&apos;t have to build</h2>
      <p className="mt-5 max-w-[36em] text-lead">
        You write the HTML. FlowMotion adds the motion, the keyboard support and the labels for screen readers.
      </p>
      <div className="mt-10">
        {parts.map((id) => (
          <div key={id} className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-4 border-t-3 border-ink py-6 md:grid-cols-[14rem_minmax(0,1fr)]">
            <div>
              <h3 className="text-[1.5rem]">{examples[id].title}</h3>
              <p className="mt-1 text-ink-soft">{examples[id].text}</p>
              <Link
                href={`/examples#${id}`}
                aria-label={`See the code for ${examples[id].title}`}
                className="tap font-semibold underline decoration-2 underline-offset-4"
              >
                See the code
              </Link>
            </div>
            <Live id={id} html={exampleHtml(id)} />
          </div>
        ))}
      </div>
    </section>
  );
}
