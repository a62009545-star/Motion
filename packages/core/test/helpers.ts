import type { Clock, NewEvent } from "../src/index.ts";
import { createScene } from "../src/index.ts";

/** A repeatable random number generator, so a failure can be run again. */
export function random(seed: number): () => number {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

export class ManualClock implements Clock {
  time = 0;
  #next = 1;
  readonly #waiting = new Map<number, () => void>();

  now = () => this.time;
  request = (callback: () => void) => {
    this.#waiting.set(this.#next, callback);
    return this.#next++;
  };
  cancel = (handle: unknown) => void this.#waiting.delete(handle as number);

  get idle() {
    return this.#waiting.size === 0;
  }

  /** Moves on by `ms`, one 10 ms frame at a time. */
  advance(ms: number) {
    for (let left = ms; left > 0; left -= 10) {
      this.time += Math.min(10, left);
      const callbacks = [...this.#waiting.values()];
      this.#waiting.clear();
      for (const callback of callbacks) callback();
    }
  }
}

export type Events = { move: number; state: string; send: undefined; plain: unknown };

export const scene = createScene<Events>({
  nodes: { a: { values: { x: 0, y: 0 } }, b: {} },
  on: {
    move: ({ data }, s) => {
      s.to("a", { x: data }, { spring: { damping: 12 } });
      s.to("a", { y: data }, { duration: 700, delay: 250 });
    },
    state: ({ data }, s) => s.state("a", data, { delay: 120 }),
    send: (_, s) => s.packet("a", "b", { duration: 900, delay: 60 }),
  },
});

export function randomEvents(count: number, seed: number): (NewEvent<Events> & { at: number })[] {
  const next = random(seed);
  let at = 5000;
  return Array.from({ length: count }, () => {
    at += next() < 0.7 ? next() * 80 : next() * 9000;
    const kind = next();
    if (kind < 0.5) return { type: "move" as const, at, data: Math.round(next() * 300) };
    if (kind < 0.8) return { type: "state" as const, at, data: `s${Math.floor(next() * 5)}` };
    return { type: "send" as const, at };
  });
}
