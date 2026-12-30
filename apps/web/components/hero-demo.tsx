"use client";

import { animate, blurIn, fadeIn, popIn, shake, slideIn, type SpringOptions, stagger } from "flowmotion";
import { useEffect, useState } from "react";
import { CodeFrame } from "./code-frame";
import { Slider } from "./controls";

const effects = {
  Hop: "animate",
  Fade: "fadeIn",
  Slide: "slideIn",
  Pop: "popIn",
  Blur: "blurIn",
  Shake: "shake",
} as const;
type Effect = keyof typeof effects;
const library = { fadeIn, slideIn, popIn, blurIn, shake };

type Settings = { effect: Effect; duration: number; each: number; springy: boolean };
const loose: SpringOptions = { damping: 12 };
const words = "#headline span";

function play({ effect, duration, each, springy }: Settings) {
  // Pop is a spring already, so an exact length has to switch that off.
  const options = { ...(springy ? { spring: loose } : { duration, spring: false }), delay: stagger(each) };
  const name = effects[effect];
  if (name === "animate") animate(words, { y: [0, -28, 0] }, options);
  else library[name](words, options);
}

function describe({ effect, duration, each, springy }: Settings) {
  const pace = springy ? "spring: { damping: 12 }" : `duration: ${duration}${effect === "Pop" ? ", spring: false" : ""}`;
  const move = effect === "Hop" ? `"h1 span", { y: [0, -28, 0] }` : `"h1 span"`;
  return `${effects[effect]}(${move}, { ${pace}, delay: stagger(${each}) });`;
}

export function HeroDemo() {
  const [settings, setSettings] = useState<Settings>({ effect: "Hop", duration: 600, each: 80, springy: false });

  // One hop to show that the headline is the demo. It never hides the words.
  useEffect(() => play({ effect: "Hop", duration: 600, each: 80, springy: false }), []);

  function change(next: Partial<Settings>) {
    const made = { ...settings, ...next };
    setSettings(made);
    play(made);
  }

  return (
    <>
      <div role="group" aria-label="Effects" data-needs-js className="flex flex-wrap gap-2">
        {(Object.keys(effects) as Effect[]).map((effect) => (
          <button
            key={effect}
            type="button"
            aria-pressed={settings.effect === effect}
            onClick={() => change({ effect })}
            className="min-h-13 border-2 border-field-ink px-5 text-xl font-bold transition-colors duration-(--hover) hover:bg-box hover:text-box-ink aria-pressed:bg-box aria-pressed:text-box-ink"
          >
            {effect}
          </button>
        ))}
      </div>
      <div className="mt-3">
        <CodeFrame label="Code">
          <pre className="max-sm:w-auto! max-sm:whitespace-pre-wrap"><code>{describe(settings)}</code></pre>
        </CodeFrame>
      </div>
      <div data-needs-js className="mt-4 flex flex-wrap items-end gap-x-10 gap-y-3">
        {settings.springy ? (
          <p className="min-w-40 flex-1 pb-2"><b>Speed</b> is set by the spring</p>
        ) : (
          <Slider label="Speed" min={200} max={1600} step={100} unit="ms" value={settings.duration} onChange={(duration) => change({ duration })} />
        )}
        <Slider label="One after another" min={0} max={240} step={20} unit="ms" value={settings.each} onChange={(each) => change({ each })} />
        <label className="tap gap-2 font-semibold">
          <input type="checkbox" checked={settings.springy} onChange={(event) => change({ springy: event.target.checked })} className="size-6 accent-box" />
          Springy
        </label>
      </div>
    </>
  );
}
