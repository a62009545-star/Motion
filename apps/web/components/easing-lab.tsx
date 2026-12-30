"use client";

import { animate, cubicBezier, spring, type Options as Timing } from "flowmotion";
import { useRef, useState } from "react";
import { buttonStyle } from "./button-style";
import { CodeFrame } from "./code-frame";
import { Choice, type Control, Controls, type Options } from "./controls";

const range = (name: string, label: string, min: number, max: number, step: number, value: number, unit?: string): Control => ({
  kind: "range", name, label, min, max, step, value, ...(unit && { unit }),
});

const kinds = {
  spring: {
    controls: [
      range("stiffness", "Stiffness", 20, 500, 5, 170),
      range("damping", "Damping", 2, 60, 1, 26),
      range("mass", "Mass", 0.5, 5, 0.5, 1),
    ],
    presets: {
      Default: { stiffness: 170, damping: 26, mass: 1 },
      Quick: { stiffness: 420, damping: 40, mass: 1 },
      Slow: { stiffness: 60, damping: 16, mass: 1 },
      Loose: { stiffness: 170, damping: 10, mass: 1 },
    } as Record<string, Options>,
  },
  curve: {
    controls: [
      range("x1", "First point, time", 0, 1, 0.01, 0.22),
      range("y1", "First point, progress", -0.5, 1.5, 0.01, 0.61),
      range("x2", "Second point, time", 0, 1, 0.01, 0.36),
      range("y2", "Second point, progress", -0.5, 1.5, 0.01, 1),
      range("duration", "Duration", 100, 2000, 50, 500, "ms"),
    ],
    presets: {
      "Smooth out": { x1: 0.22, y1: 0.61, x2: 0.36, y2: 1, duration: 500 },
      "In and out": { x1: 0.65, y1: 0, x2: 0.35, y2: 1, duration: 600 },
      "Speed up": { x1: 0.32, y1: 0, x2: 0.67, y2: 0, duration: 400 },
      Straight: { x1: 0, y1: 0, x2: 1, y2: 1, duration: 500 },
    } as Record<string, Options>,
  },
};
type Kind = keyof typeof kinds;

function build(kind: Kind, options: Options) {
  const o = options as Record<string, number>;
  let timing: Timing;
  let at: (time: number) => number;
  let duration: number;
  let code: string;

  if (kind === "spring") {
    const settings = { stiffness: o.stiffness!, damping: o.damping!, mass: o.mass! };
    const solved = spring(0, 1, 0, settings);
    timing = { spring: settings };
    at = (time) => solved.at(time).value;
    duration = solved.duration;
    code = `animate("#box", { x: 200 }, {\n  spring: {\n    stiffness: ${o.stiffness},\n    damping: ${o.damping},\n    mass: ${o.mass},\n  },\n});`;
  } else {
    const points = [o.x1!, o.y1!, o.x2!, o.y2!] as const;
    const ease = cubicBezier(...points);
    timing = { duration: o.duration!, ease };
    at = (time) => ease(time / o.duration!);
    duration = o.duration!;
    code = `import { animate, cubicBezier } from "flowmotion";\n\nanimate("#box", { x: 200 }, {\n  duration: ${o.duration},\n  ease: cubicBezier(${points.join(", ")}),\n});`;
  }

  return { timing, at, duration, code };
}

const first = kinds.spring.presets.Default!;

export function EasingLab() {
  const [lab, setLab] = useState(() => ({ kind: "spring" as Kind, options: first, ...build("spring", first) }));
  const runner = useRef<HTMLDivElement>(null);
  const { kind, options, timing, at, duration, code } = lab;
  const { controls, presets } = kinds[kind];
  const preset = Object.keys(presets).find((name) => JSON.stringify(presets[name]) === JSON.stringify(options)) ?? "";

  function play(timing: Timing) {
    const box = runner.current!;
    animate(box, { x: [0, box.parentElement!.clientWidth - box.offsetWidth] }, timing);
  }

  function show(kind: Kind, options: Options) {
    const made = build(kind, options);
    play(made.timing);
    setLab({ kind, options, ...made });
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-12">
      <div>
        <Curve at={at} duration={duration} />
        <div className="bg-stage px-4 py-6 text-stage-ink">
          <div className="border-b-3 border-current"><div ref={runner} className="runner" /></div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" data-needs-js onClick={() => play(timing)} className={buttonStyle}>Play</button>
          <p className="font-semibold tabular-nums">
            {kind === "spring" ? "Settles in" : "Takes"} {Math.round(duration).toLocaleString("en")} ms
          </p>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <Choice
          label="Type"
          options={[["spring", "Spring"], ["curve", "Curve"]]}
          value={kind}
          onChange={(value) => show(value as Kind, Object.values(kinds[value as Kind].presets)[0]!)}
        />
        <Choice
          label="Start from"
          options={Object.keys(presets).map((name) => [name, name] as const)}
          value={preset}
          onChange={(name) => show(kind, presets[name]!)}
        />
        <div className="grid gap-4">
          <Controls controls={controls} options={options} onChange={(name, value) => show(kind, { ...options, [name]: value })} />
        </div>
        <CodeFrame label="Code">
          <pre><code>{code}</code></pre>
        </CodeFrame>
      </div>
    </div>
  );
}

const WIDTH = 600;
const HEIGHT = 300;

function Curve({ at, duration }: { at: (time: number) => number; duration: number }) {
  const values = Array.from({ length: 201 }, (_, i) => at((duration * i) / 200));
  const top = Math.max(1.1, ...values) + 0.05;
  const bottom = Math.min(0, ...values) - 0.05;
  const y = (value: number) => (((top - value) / (top - bottom)) * HEIGHT).toFixed(1);
  const path = values.map((value, i) => `${i ? "L" : "M"}${(WIDTH * i) / 200} ${y(value)}`).join("");
  const peak = Math.max(...values);
  return (
    <div className="border-3 border-box bg-tape text-tape-ink">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Progress over ${Math.round(duration)} milliseconds. ${peak > 1.001 ? `It goes ${Math.round((peak - 1) * 100)}% past the end before it stops.` : "It never goes past the end."}`}
        className="block h-56 w-full sm:h-72"
      >
        <path d={`M0 ${y(0)}H${WIDTH}M0 ${y(1)}H${WIDTH}`} stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
        <path d={path} fill="none" stroke="currentColor" strokeWidth="4" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
