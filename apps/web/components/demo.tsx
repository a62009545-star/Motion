"use client";

import { usePlayerValue } from "@flowmotion/react";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { type AnyPlayer, defaults, type DemoId, getDemo, startCode } from "@/lib/demos";
import { Choice, Controls } from "./controls";
import { CopyButton } from "./copy-button";
import { buttonStyle, Moment, PlayButton, Stage } from "./stage";

/** One example: the moving picture, its controls and the code that runs it. */
export function Demo({ id, html, source }: { id: DemoId; html: string; source: ReactNode }) {
  const demo = getDemo(id);
  const [run, setRun] = useState(() => {
    const options = defaults(demo.controls);
    return { options, ...demo.create(options) };
  });
  const { player, options, send } = run;
  const [rate, setRate] = useState("1");

  function change(name: string, value: string | number) {
    const next = { ...options, [name]: value };
    const made = demo.create(next);
    made.player.seek(0);
    made.player.play();
    setRun({ options: next, ...made });
  }

  function changeRate(value: string) {
    setRate(value);
    player.setRate(Number(value));
    player.play();
  }

  const start = startCode(id, options) + (rate === "1" ? "" : `\nplayer.setRate(${rate});`);

  return (
    <div className="@container">
      <div className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="min-w-0">
          <Stage player={player} html={html} />
          <div className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-4">
            {send ? <LiveControls player={player} send={send} /> : <PlayButton player={player} />}
            {demo.speeds && (
              <Choice
                label="Speed"
                options={[["0.25", "¼×"], ["1", "1×"], ["2", "2×"], ["-1", "Back"]]}
                value={rate}
                onChange={changeRate}
              />
            )}
            <Controls controls={demo.controls} options={options} onChange={change} />
            <p className="basis-full"><Moment player={player} /></p>
          </div>
        </div>
        <div data-code className="min-w-0 bg-box text-box-ink">
          <div className="flex flex-wrap items-center justify-between gap-x-4 pl-4">
            <Link href={`/playground#example=${id}`} className="tap font-semibold underline decoration-2 underline-offset-4">
              Open in the playground
            </Link>
            <CopyButton />
          </div>
          <div role="group" aria-label={`Code for ${demo.title}`} tabIndex={0} className="code-scroll max-h-[24rem]">
            {source}
          </div>
          {/* Always in view, because this is the part that changes with the controls. */}
          <div role="group" aria-label="How it starts" tabIndex={0} className="code-scroll border-t border-[#5a534b]">
            <pre><code>{start}</code></pre>
          </div>
        </div>
      </div>
    </div>
  );
}

function LiveControls({ player, send }: { player: AnyPlayer; send: () => void }) {
  const live = usePlayerValue(player, (p) => p.state.live);
  const empty = usePlayerValue(player, (p) => p.marks.length === 0);
  return (
    <>
      <button
        type="button"
        data-needs-js
        onClick={() => {
          if (empty) player.goLive();
          send();
        }}
        className={buttonStyle}
      >
        Send a request
      </button>
      {!empty && !live && (
        <button type="button" onClick={() => player.goLive()} className={buttonStyle}>
          Go live
        </button>
      )}
      {!empty && <PlayButton player={player} />}
    </>
  );
}
