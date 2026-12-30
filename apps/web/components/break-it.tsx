"use client";

import { usePlayerValue } from "@flowmotion/react";
import { useEffect, useRef, useState } from "react";
import { getDemo } from "@/lib/demos";
import { buttonStyle, Moment, PlayButton, Stage } from "./stage";

const steps = [
  { name: "Request", text: "The client asks the API for an order. The API asks the database.", event: "client.sent" },
  { name: "Failure", text: "The database doesn't answer in time.", event: "db.timedOut" },
  { name: "Retry", text: "The API waits, then asks again.", event: "api.retried" },
  { name: "Recovery", text: "The database answers, and the client gets its order.", event: "db.answered" },
] as const;

export function BreakIt({ html }: { html: string }) {
  const [player] = useState(() => getDemo("retry").create({ timeout: 2000 }).player);
  const starts = steps.map(({ event }) => player.marks.find((mark) => mark.event.type === event)!.time);
  const current = usePlayerValue(player, (p) => starts.findLastIndex((start) => start <= p.state.time));
  const stopWatching = useRef<() => void>(undefined);
  useEffect(() => () => stopWatching.current?.(), []);

  /** Plays one step, and stops just before the next. */
  function show(step: number) {
    stopWatching.current?.();
    player.seek(starts[step]!);
    player.play();
    const end = starts[step + 1];
    if (end === undefined) return;
    const unsubscribe = player.subscribe(() => {
      const { time, status } = player.state;
      if (status === "paused") return unsubscribe();
      if (time < end - 40) return;
      unsubscribe();
      player.pause();
    });
    stopWatching.current = unsubscribe;
  }

  return (
    <section id="break-it" className="py-[clamp(3.5rem,8vw,7rem)]">
      <h2 className="text-title">Break it, rewind it</h2>
      <p className="mt-5 max-w-[36em] text-lead">
        A request that fails and recovers is over before you can read it. Here is one, in four steps. Choose a step, or
        drag the timeline.
      </p>
      <div className="mt-10">
        <Stage player={player} html={html} />
      </div>
      <ol className="mt-6 grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ name, text }, i) => (
          <li key={name} aria-current={i === current ? "step" : undefined} className="group">
            <div className="h-[3px] bg-ink transition-transform duration-(--hover) group-aria-[current]:scale-y-400" />
            <h3 className="mt-2">
              <button
                type="button"
                onClick={() => show(i)}
                className="tap w-full font-bold underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-(--hover) hover:decoration-current"
              >
                {name}
              </button>
            </h3>
            <p className="text-ink-soft">{text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          data-needs-js
          onClick={() => show(current === steps.length - 1 ? 0 : current + 1)}
          className={`${buttonStyle} w-44`}
        >
          {current === steps.length - 1 ? "Start again" : `Next: ${steps[current + 1]!.name.toLowerCase()}`}
        </button>
        <PlayButton player={player} />
        <Moment player={player} />
      </div>
    </section>
  );
}
