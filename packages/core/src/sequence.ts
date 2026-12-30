import { createLog, type EventLog } from "./log.ts";
import { createScene, type NodeSetup, type Scene, type SceneActions } from "./scene.ts";

export type Step = {
  /** Milliseconds from the start. */
  at: number;
  /** Shown in the player's marks. */
  name?: string;
  /** Like an event handler, it must do the same thing every time. */
  run: (scene: SceneActions) => void;
};

export type SequenceEvents = {
  start: undefined;
  step: { index: number; name: string | undefined };
};

/** An animation written by hand instead of recorded. Pass the result to `createPlayer`. */
export function createSequence(options: {
  nodes: readonly string[] | Record<string, NodeSetup>;
  steps: readonly Step[];
}): { log: EventLog<SequenceEvents>; scene: Scene<SequenceEvents> } {
  const { nodes, steps } = options;
  const log = createLog<SequenceEvents>();
  if (!steps.some((step) => step.at === 0)) log.push({ type: "start", at: 0 });
  steps.forEach(({ at, name }, index) => {
    if (!(at >= 0)) throw new RangeError(`Step ${name ?? index} can't start at ${at}.`);
    log.push({ type: "step", at, data: { index, name } });
  });
  return { log, scene: createScene<SequenceEvents>({ nodes, on: { step: ({ data }, s) => steps[data.index]!.run(s) } }) };
}

/**
 * Delays, in milliseconds, for starting a group one after another.
 * `from` is where the group starts: an end, the middle, or an index.
 */
export function stagger(
  count: number,
  { each = 60, from = "start" }: { each?: number; from?: "start" | "center" | "end" | number } = {},
): number[] {
  const origin = from === "start" ? 0 : from === "end" ? count - 1 : from === "center" ? (count - 1) / 2 : from;
  const distances = Array.from({ length: count }, (_, i) => Math.abs(i - origin));
  const nearest = Math.min(...distances);
  return distances.map((distance) => (distance - nearest) * each);
}
