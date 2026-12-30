"use client";

import { mount } from "@flowmotion/core/dom";
import { usePlayerValue } from "@flowmotion/react";
import { useEffect, useRef, useState } from "react";
import type { AnyPlayer } from "@/lib/demos";
import { fillFrame } from "@/lib/first-frame";
import { Tape } from "./tape";

/** "2,015 ms: db timed out" for a log, or the step's name for a sequence. */
export function describeMoment(player: AnyPlayer): string {
  const { event } = player.frame;
  if (!event) return "No events yet";
  if (event.type === "start") return "Start";
  if (event.type === "step") return (event.data as { name?: string }).name ?? "Step";
  const start = player.marks[0]!.event.at;
  const words = event.type.replace(/([A-Z])/g, " $1").replace(".", " ").toLowerCase();
  return `${(event.at - start).toLocaleString("en")} ms: ${words}`;
}

/** An example's own markup, drawn by the engine, with its timeline. */
export function Stage({ player, html }: { player: AnyPlayer; html: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [first] = useState(() => ({ __html: fillFrame(html, player.frame) }));

  useEffect(() => {
    const unmount = mount(player, root.current);
    return () => {
      player.pause();
      unmount();
    };
  }, [player]);

  return (
    <div>
      <div className="grid min-h-60 items-center bg-stage px-2 py-5 text-stage-ink sm:p-7">
        <div ref={root} dangerouslySetInnerHTML={first} className="min-w-0" />
      </div>
      <Tape player={player} describe={describeMoment} />
    </div>
  );
}

export const buttonStyle =
  "tap justify-center border-2 border-current px-4 font-semibold transition-colors duration-(--hover) hover:bg-ink hover:text-page";

export function PlayButton({ player }: { player: AnyPlayer }) {
  const status = usePlayerValue(player, (p) => p.state.status);
  return (
    <button
      type="button"
      data-needs-js
      onClick={() => (status === "playing" ? player.pause() : player.play())}
      className={`${buttonStyle} w-24`}
    >
      {status === "playing" ? "Pause" : "Play"}
    </button>
  );
}

export function Moment({ player }: { player: AnyPlayer }) {
  const text = usePlayerValue(player, describeMoment);
  return <span className="font-semibold tabular-nums">{text}</span>;
}
