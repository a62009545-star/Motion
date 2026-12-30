import type { Metadata } from "next";
import { Example } from "@/components/example";
import { Gallery } from "@/components/gallery";
import { demoIds, demos } from "@/lib/demos";

export const metadata: Metadata = {
  title: "Examples",
  description: "Live FlowMotion examples with their code: API requests, AI agent runs, deployments, springs and stagger.",
  alternates: { canonical: "/examples" },
};

// Whole scenes first, then the parts they are made of.
const order = demoIds.toSorted((a, b) => demos[b].topics.length - demos[a].topics.length);

export default function Examples() {
  return (
    <div className="shell py-[clamp(2.5rem,6vw,5rem)]">
      <h1 className="text-title">Examples</h1>
      <p className="mt-5 mb-8 max-w-[36em] text-lead">
        Each one runs from the code beside it. They share{" "}
        <a
          href="https://github.com/a62009545-star/Motion/blob/HEAD/apps/web/examples/examples.css"
          className="font-semibold underline decoration-2 underline-offset-4"
        >
          one stylesheet
        </a>
        .
      </p>
      <Gallery
        items={order.map((id) => ({
          id,
          topics: demos[id].topics,
          content: (
            <>
              <h2 className="text-[1.75rem] leading-tight">{demos[id].title}</h2>
              <p className="mt-2 mb-5 max-w-[40em] text-ink-soft">{demos[id].text}</p>
              <Example id={id} />
            </>
          ),
        }))}
      />
    </div>
  );
}
