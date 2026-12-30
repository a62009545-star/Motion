"use client";

import { Animation, inView } from "flowmotion";
import { useEffect, useRef, useState } from "react";
import { runs } from "@/lib/example-runs";
import { type ExampleId, getExample } from "@/lib/examples";
import { buttonStyle } from "./button-style";

/** An example's own HTML, moved by its own code. */
export function Live({ id, html }: { id: ExampleId; html: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [markup] = useState({ __html: html });
  const animation = useRef<Animation>(undefined);
  const [moment, setMoment] = useState({ time: 0, duration: 1 });
  const { replay, scrub } = getExample(id);

  useEffect(() => {
    const made = runs[id]();
    if (!(made instanceof Animation)) {
      return () => (typeof made === "function" ? made() : made?.destroy());
    }
    // Waits at its first moment until someone can see it.
    animation.current = made.pause();
    const stops = [
      inView(root.current, () => made.play(), { amount: 0.5 }),
      made.onChange(() => scrub && setMoment({ time: made.time, duration: made.duration })),
    ];
    return () => {
      for (const stop of stops) stop();
      made.cancel();
    };
  }, [id, scrub]);

  return (
    <div className="flex h-full flex-col bg-stage text-stage-ink">
      <div
        ref={root}
        dangerouslySetInnerHTML={markup}
        className="grid min-h-60 flex-1 grid-cols-[minmax(0,1fr)] content-center overflow-x-clip px-4 py-8 sm:px-8"
      />
      {replay && (
        <div data-needs-js className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-tape px-4 py-2 text-tape-ink">
          <button type="button" onClick={() => animation.current?.restart()} className={buttonStyle.replace("hover:bg-ink hover:text-page", "hover:bg-box hover:text-box-ink")}>
            Play again
          </button>
          {scrub && (
            <input
              type="range"
              aria-label="Moment"
              aria-valuetext={`${Math.round(moment.time)} milliseconds`}
              min={0}
              max={Math.ceil(moment.duration)}
              step={1}
              value={moment.time}
              onChange={(event) => animation.current?.pause().seek(event.currentTarget.valueAsNumber)}
              className="slider min-w-40 flex-1"
            />
          )}
        </div>
      )}
    </div>
  );
}
