import { Fragment } from "react";
import type { NodeFrame } from "@/lib/hero-frame";

/** Client, API and Database at a single moment. */
export function FlowFrame({ nodes }: { nodes: readonly NodeFrame[] }) {
  return (
    <div className="flex items-center">
      {nodes.map((node, i) => (
        <Fragment key={node.name}>
          {i > 0 && <span aria-hidden="true" className="h-[3px] flex-1 bg-box" />}
          <div
            className={`flex min-h-24 w-[clamp(5.375rem,17vw,13.75rem)] flex-col justify-between border-3 border-box px-[clamp(0.4rem,1vw,0.875rem)] py-3 md:min-h-32 ${
              node.failed ? "stripes" : "bg-box text-box-ink"
            }`}
          >
            <span className="text-[clamp(0.875rem,2vw,1.5rem)] leading-tight font-bold">{node.name}</span>
            <span className="text-[clamp(0.8125rem,1.4vw,1rem)] leading-tight">{node.status}</span>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
