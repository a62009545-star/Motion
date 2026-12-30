import { afterEach, beforeEach, vi } from "vitest";

let now = 0;
let queue: FrameRequestCallback[] = [];
export const settings = { reduce: false };

/** Runs the clock by hand, in steps of 10 ms. */
export function pass(ms: number) {
  for (let left = ms; left > 0 && queue.length > 0; left -= 10) {
    now += Math.min(10, left);
    for (const callback of queue.splice(0)) callback(now);
  }
}
/** Runs the clock and then lets promises finish. */
export async function settle(ms = 3000) {
  pass(ms);
  await new Promise((resolve) => setTimeout(resolve));
}

export function withClock() {
  beforeEach(() => {
    now = 0;
    queue = [];
    settings.reduce = false;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => queue.push(callback));
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.stubGlobal("matchMedia", () => ({ matches: settings.reduce }));
  });
  afterEach(() => {
    pass(20_000);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
}
