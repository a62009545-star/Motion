import type { EventMap, Player } from "@flowmotion/core";
import { createDemo as packets } from "@/examples/packets";
import { createDemo as replay } from "@/examples/replay";
import { createDemo as retry } from "@/examples/retry";
import { createDemo as springs } from "@/examples/springs";
import { createDemo as stagger } from "@/examples/stagger";
import { createDemo as states } from "@/examples/states";
import { createDemo as timeline } from "@/examples/timeline";
import { createDemo as views } from "@/examples/views";

// Each demo has its own event types, and the site only draws them.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyPlayer = Player<any>;
export type DemoPlayer = Player<EventMap>;

export type Options = Record<string, string | number>;
export type Control =
  | { kind: "range"; name: string; label: string; min: number; max: number; step: number; value: number; unit?: string }
  | { kind: "choice"; name: string; label: string; options: readonly (readonly [value: string, label: string])[]; value: string };

export const topics = ["API", "AI agents", "Deployments", "Motion"] as const;
export type Topic = (typeof topics)[number];

type Demo = {
  title: string;
  text: string;
  topics: readonly Topic[];
  controls: readonly Control[];
  create: (options: Options) => { player: AnyPlayer; send?: () => void };
  /** Shows speed buttons, which act on the running player instead of making a new one. */
  speeds?: boolean;
};

export const demos = {
  timeline: {
    title: "Timeline",
    text: "Steps can overlap. Play them at any speed, or backwards, and stop at any moment.",
    topics: ["Motion", "Deployments"],
    controls: [],
    speeds: true,
    create: () => ({ player: timeline() }),
  },
  springs: {
    title: "Springs",
    text: "The box is told to turn round halfway. It keeps its speed and never jumps, whichever settings you choose.",
    topics: ["Motion"],
    controls: [
      { kind: "range", name: "stiffness", label: "Stiffness", min: 40, max: 400, step: 10, value: 170 },
      { kind: "range", name: "damping", label: "Damping", min: 4, max: 40, step: 1, value: 12 },
    ],
    create: (o) => ({ player: springs(o) }),
  },
  stagger: {
    title: "Stagger",
    text: "Start a group one after another, from either end or from the middle.",
    topics: ["Motion"],
    controls: [
      {
        kind: "choice",
        name: "from",
        label: "Start from",
        options: [["start", "Left"], ["center", "Middle"], ["end", "Right"]],
        value: "center",
      },
      { kind: "range", name: "each", label: "Delay", min: 20, max: 160, step: 10, value: 60, unit: "ms" },
    ],
    create: (o) => ({ player: stagger(o) }),
  },
  states: {
    title: "Node states",
    text: "An event puts a node in a named state. You decide what each state looks like in CSS.",
    topics: ["AI agents"],
    controls: [
      {
        kind: "choice",
        name: "outcome",
        label: "The tool",
        options: [["answer", "Works"], ["error", "Fails"]],
        value: "answer",
      },
    ],
    create: (o) => ({ player: states(o) }),
  },
  packets: {
    title: "Packets",
    text: "Packets travel along the link between two nodes, in either direction, and several can share it.",
    topics: ["API"],
    controls: [
      { kind: "range", name: "duration", label: "Travel time", min: 200, max: 1400, step: 100, value: 900, unit: "ms" },
    ],
    create: (o) => ({ player: packets(o) }),
  },
  replay: {
    title: "Live and replay",
    text: "Send some requests and watch them arrive. Drag back to look again. New ones are still recorded, and Go live catches up.",
    topics: ["API"],
    controls: [],
    create: () => replay(),
  },
  retry: {
    title: "Request, failure, retry",
    text: "The database times out once, and the API tries again. Long waits are shortened on screen, and the original times are kept.",
    topics: ["API"],
    controls: [
      { kind: "range", name: "timeout", label: "Real timeout", min: 100, max: 30_000, step: 100, value: 2000, unit: "ms" },
    ],
    create: (o) => ({ player: retry(o) }),
  },
  views: {
    title: "One log, three views",
    text: "An AI agent releases a new version, and a test fails on the way. The same ten events drive all three pictures.",
    topics: ["API", "AI agents", "Deployments"],
    controls: [],
    create: () => ({ player: views() }),
  },
} satisfies Record<string, Demo>;

export type DemoId = keyof typeof demos;
export const demoIds = Object.keys(demos) as DemoId[];
export const getDemo = (id: DemoId): Demo => demos[id];

export const defaults = (controls: readonly Control[]): Options =>
  Object.fromEntries(controls.map(({ name, value }) => [name, value]));

/** The lines that start a demo. Shown under its source, and run in the playground. */
export function startCode(id: DemoId, options: Options = {}): string {
  const args = Object.entries(options).map(([name, value]) => `${name}: ${JSON.stringify(value)}`);
  const list = args.length > 1 ? `{\n${args.map((arg) => `  ${arg},\n`).join("")}}` : `{ ${args.join()} }`;
  const call = `createDemo(${args.length > 0 ? list : ""})`;
  const draw = `mount(player, document.querySelector("#${id}-flow"));`;
  if (id === "replay") {
    return `export const { player, send } = ${call};\n${draw}\nplayer.goLive();\nsend();\nsetInterval(send, 4000);`;
  }
  return `export const player = ${call};\n${draw}\nplayer.play();`;
}
