import { expect, it } from "vitest";
import { createPlayer, createSequence, linear, stagger } from "../src/index.ts";
import { ManualClock } from "./helpers.ts";

it("plays hand-written steps at their own times", () => {
  const sequence = createSequence({
    nodes: ["a", "b"],
    steps: [
      { at: 600, name: "second", run: (s) => s.state("b", "on") },
      { at: 200, name: "first", run: (s) => s.to("a", { x: 100 }, { duration: 100, ease: linear }) },
    ],
  });
  const player = createPlayer({ ...sequence, startAt: 250, clock: new ManualClock() });
  expect(player.frame.nodes.a!.values.x).toBe(50);
  expect(player.frameAt(199).nodes.a!.values.x).toBe(0);
  expect(player.frameAt(600).nodes.b!.state).toBe("on");
  expect(player.marks.map((m) => m.time)).toEqual([0, 200, 600]);
  expect(() => createSequence({ nodes: [], steps: [{ at: -1, run() {} }] })).toThrow(/can't start/);
});

it("staggers from an end, the middle or an item", () => {
  expect(stagger(4, { each: 50 })).toEqual([0, 50, 100, 150]);
  expect(stagger(4, { each: 50, from: "end" })).toEqual([150, 100, 50, 0]);
  expect(stagger(4, { each: 50, from: "center" })).toEqual([50, 0, 0, 50]);
  expect(stagger(3, { each: 10, from: 1 })).toEqual([10, 0, 10]);
  expect(stagger(0)).toEqual([]);
});
