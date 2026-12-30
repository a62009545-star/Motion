"use client";

import { FlowTimeline, usePlayerValue } from "@flowmotion/react";
import { useEffect, useRef, useState } from "react";
import type { AnyPlayer } from "@/lib/demos";

type TapeProps = {
  player: AnyPlayer;
  describe: (player: AnyPlayer) => string;
  className?: string;
};

const failure = /fail|timedOut/i;

/** The timeline: a real range input over the drawn tape, so touch and keyboard both work. */
export function Tape({ player, describe, className = "h-14" }: TapeProps) {
  const head = useRef<HTMLDivElement>(null);
  const [first] = useState(() => player.state.time);
  // The log can grow, so draw the marks again when it does.
  usePlayerValue(player, (p) => p.marks.length);
  const duration = usePlayerValue(player, (p) => p.state.duration) || 1;
  const place = (time: number) => `${(time / duration) * 100}%`;

  useEffect(() => {
    const { style } = head.current!;
    const draw = () => {
      style.transform = `translateX(${(player.state.time / (player.state.duration || 1)) * 100}%)`;
    };
    draw();
    return player.subscribe(draw);
  }, [player]);

  return (
    <div
      className={`relative overflow-x-clip bg-tape text-tape-ink has-[:focus-visible]:outline-3 has-[:focus-visible]:-outline-offset-6 has-[:focus-visible]:outline-tape-ink ${className}`}
    >
      {/* Inset by half the thumb, so marks line up with where the thumb can go. */}
      <div aria-hidden="true" className="absolute inset-y-0 inset-x-3">
        {player.marks.map(({ time, event }) => (
          <i
            key={event.id}
            className={`absolute top-0 -translate-x-1/2 bg-tape-ink ${failure.test(event.type) ? "h-3/5 w-3.5" : "h-1/3 w-[3px]"}`}
            style={{ left: place(time) }}
          />
        ))}
        <div ref={head} className="absolute inset-0" style={{ transform: `translateX(${place(first)})` }}>
          <i className="absolute right-full bottom-0 h-3 w-screen bg-tape-ink" />
          <i className="absolute inset-y-0 -left-1 w-2 bg-tape-ink" />
        </div>
      </div>
      <FlowTimeline
        player={player}
        data-needs-js
        describe={() => describe(player)}
        step={50}
        className="tape-input absolute inset-0"
      />
    </div>
  );
}
