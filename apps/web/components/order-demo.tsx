"use client";

import { mount } from "@flowmotion/core/dom";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createOrderPlayer, labels, messages, type OrderPlayer } from "@/lib/order-run";

const nodes = [
  ["client", "Client"],
  ["api", "API"],
  ["db", "Database"],
] as const;

const control =
  "tap justify-center border-2 border-field-ink px-4 font-semibold transition-colors duration-(--hover) hover:bg-field-ink hover:text-field";

function startPlayer(fails: boolean) {
  const player = createOrderPlayer(fails);
  // The page opens on the failure, so the first thing you see is worth rewinding.
  const failure = player.marks.find((mark) => mark.event.type === "db.timedOut");
  player.seek(failure ? failure.time + 100 : 0);
  return player;
}

export function OrderDemo() {
  const [run, setRun] = useState(() => ({ fails: true, player: startPlayer(true) }));

  function toggleFailure() {
    const fails = !run.fails;
    const player = startPlayer(fails);
    player.seek(0);
    player.play();
    setRun({ fails, player });
  }

  return <Run player={run.player} fails={run.fails} onToggle={toggleFailure} />;
}

function Run({ player, fails, onToggle }: { player: OrderPlayer; fails: boolean; onToggle: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const getStatus = () => player.state.status;
  const status = useSyncExternalStore(player.subscribe, getStatus, getStatus);

  useEffect(() => {
    const unmount = mount(player, root.current!, { labels });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) player.play();
    return () => {
      player.pause();
      unmount();
    };
  }, [player]);

  return (
    <div ref={root}>
      <div className="shell">
        <Flow key={`flow-${fails}`} player={player} />
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 pb-6">
          <button type="button" data-needs-js onClick={onToggle} className={`${control} w-52`}>
            {fails ? "Remove the failure" : "Fail the database"}
          </button>
          <button
            type="button"
            data-needs-js
            onClick={() => (status === "playing" ? player.pause() : player.play())}
            className={`${control} w-24`}
          >
            {status === "playing" ? "Pause" : "Play"}
          </button>
          <Readout player={player} />
          <p className="basis-full text-base">
            Sample log. Short gaps are stretched so you can see them. The times are the original ones.
          </p>
        </div>
      </div>
      <Tape key={`tape-${fails}`} player={player} />
    </div>
  );
}

/** Markup for the server and the first paint. After that the engine draws, and React leaves it alone. */
function Flow({ player }: { player: OrderPlayer }) {
  const [first] = useState(() => player.frame);
  return (
    <div className="flex items-center">
      {nodes.map(([id, name], i) => (
        <Fragment key={id}>
          {i > 0 && <div data-flow-link={`${nodes[i - 1]![0]} ${id}`} className="flow-link" />}
          <div data-flow-node={id} data-state={first.nodes[id]!.state} className="flow-node">
            <span className="text-[clamp(0.875rem,2vw,1.5rem)] leading-tight font-bold">{name}</span>
            <span data-flow-label className="text-[clamp(0.8125rem,1.4vw,1rem)] leading-tight">
              {labels[first.nodes[id]!.state]}
            </span>
          </div>
        </Fragment>
      ))}
    </div>
  );
}

function describe(player: OrderPlayer) {
  const { event } = player.frame;
  return event ? `${event.at.toLocaleString("en")} ms: ${messages[event.type]}` : "";
}

function Readout({ player }: { player: OrderPlayer }) {
  const get = () => describe(player);
  const text = useSyncExternalStore(player.subscribe, get, get);
  return <span className="font-semibold tabular-nums">{text}</span>;
}

/** The timeline: a real range input under the drawn tape, so touch and keyboard both work. */
function Tape({ player }: { player: OrderPlayer }) {
  const input = useRef<HTMLInputElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const [first] = useState(() => player.state);
  const { duration } = first;
  const place = (time: number) => `${(time / duration) * 100}%`;

  useEffect(() => {
    const range = input.current!;
    const { style } = head.current!;
    const draw = () => {
      const { time } = player.state;
      style.transform = `translateX(${(time / duration) * 100}%)`;
      range.value = String(time);
      range.setAttribute("aria-valuetext", describe(player));
    };
    draw();
    return player.subscribe(draw);
  }, [player, duration]);

  return (
    <div className="relative h-18 overflow-x-clip bg-tape text-tape-ink has-[:focus-visible]:outline-3 has-[:focus-visible]:-outline-offset-6 has-[:focus-visible]:outline-tape-ink">
      {/* Inset by half the thumb, so marks line up with where the thumb can go. */}
      <div aria-hidden="true" className="absolute inset-y-0 inset-x-3">
        {player.marks.map(({ time, event }) => (
          <i
            key={event.id}
            className={`absolute top-0 -translate-x-1/2 bg-tape-ink ${event.type === "db.timedOut" ? "h-11 w-3.5" : "h-6 w-[3px]"}`}
            style={{ left: place(time) }}
          />
        ))}
        <div ref={head} className="absolute inset-0" style={{ transform: `translateX(${place(first.time)})` }}>
          <i className="absolute right-full bottom-0 h-3 w-screen bg-tape-ink" />
          <i className="absolute inset-y-0 -left-1 w-2 bg-tape-ink" />
        </div>
      </div>
      <input
        ref={input}
        type="range"
        data-needs-js
        aria-label="Timeline"
        aria-valuetext={describe(player)}
        min={0}
        max={duration}
        step={50}
        defaultValue={first.time}
        onInput={(event) => {
          player.pause();
          player.seek(Number(event.currentTarget.value));
        }}
        className="tape-input absolute inset-0"
      />
    </div>
  );
}
