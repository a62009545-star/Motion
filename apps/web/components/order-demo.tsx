"use client";

import { mount } from "@flowmotion/core/dom";
import { usePlayerValue } from "@flowmotion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { Tape } from "./tape";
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
  const status = usePlayerValue(player, (p) => p.state.status);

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
      <Tape key={`tape-${fails}`} player={player} describe={describe} className="h-18" />
    </div>
  );
}

/** Markup for the server and the first paint. After that the engine draws, and React leaves it alone. */
function Flow({ player }: { player: OrderPlayer }) {
  const [first] = useState(() => player.frame);
  return (
    <div className="hero-flow flow-row">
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

function describe(player: Pick<OrderPlayer, "frame">) {
  const { event } = player.frame;
  return event ? `${event.at.toLocaleString("en")} ms: ${messages[event.type]}` : "";
}

function Readout({ player }: { player: OrderPlayer }) {
  const text = usePlayerValue(player, describe);
  return <span className="font-semibold tabular-nums">{text}</span>;
}
