import { describe, expect, it } from "vitest";
import { createLog, createPlayer, createScene } from "../src/index.ts";
import { type Events, ManualClock, random, randomEvents, scene } from "./helpers.ts";

const pace = { min: 400, max: 2000 };
const seeds = [7, 99, 2026];

function filled(events: ReturnType<typeof randomEvents>) {
  const log = createLog<Events>();
  for (const event of events) log.push(event);
  return createPlayer({ log, scene, pace, clock: new ManualClock() });
}

describe.each(seeds)("the picture depends only on the log and the time (seed %i)", (seed) => {
  const events = randomEvents(300, seed);
  const player = filled(events);
  const { duration } = player.state;

  it("gives the same frame whatever order you visit times in", () => {
    const next = random(seed);
    const times = Array.from({ length: 1000 }, () => next() * duration).sort((a, b) => a - b);
    const forwards = times.map((t) => player.frameAt(t));
    const backwards = times.toReversed().map((t) => player.frameAt(t));
    expect(backwards.toReversed()).toEqual(forwards);
  });

  it("shows live what a replay shows later", () => {
    const next = random(seed);
    const log = createLog<Events>();
    const live = createPlayer({ log, scene, pace, clock: new ManualClock() });
    events.forEach((event, i) => {
      log.push(event);
      const from = player.marks[i]!.time;
      const until = player.marks[i + 1]?.time ?? duration;
      const time = from + next() * (until - from) * 0.999;
      expect(live.frameAt(time)).toEqual(player.frameAt(time));
    });
  });

  it("puts a late event where it belongs", () => {
    const shuffled = [...events];
    shuffled.push(...shuffled.splice(120, 1));
    const late = filled(shuffled);
    expect(late.marks.map((m) => m.time)).toEqual(player.marks.map((m) => m.time));
    for (let t = 0; t < duration; t += duration / 200) {
      const { nodes } = late.frameAt(t);
      expect(nodes).toEqual(player.frameAt(t).nodes);
    }
  });

  it("survives saving and loading", () => {
    const log = createLog<Events>();
    for (const event of events) log.push(event);
    const loaded = createLog<Events>(JSON.parse(JSON.stringify(log)));
    const again = createPlayer({ log: loaded, scene, pace, clock: new ManualClock() });
    for (let t = 0; t < duration; t += duration / 200) expect(again.frameAt(t)).toEqual(player.frameAt(t));
  });

  it("never jumps when a movement is interrupted", () => {
    for (const { time } of player.marks) {
      for (const at of [time, time + 250]) {
        const before = player.frameAt(at - 0.001).nodes.a!.values;
        const after = player.frameAt(at + 0.001).nodes.a!.values;
        expect(Math.abs(before.x! - after.x!)).toBeLessThan(0.2);
        expect(Math.abs(before.y! - after.y!)).toBeLessThan(0.2);
      }
    }
  });
});

it("keeps a spring's speed when it is interrupted", () => {
  const log = createLog<Events>();
  log.push({ type: "move", at: 0, data: 300 });
  log.push({ type: "move", at: 120, data: 0 });
  const player = createPlayer({ log, scene, clock: new ManualClock() });
  const x = (t: number) => player.frameAt(t).nodes.a!.values.x!;
  const before = x(120) - x(119);
  const after = x(121) - x(120);
  expect(before).toBeGreaterThan(1);
  expect(Math.abs(after - before)).toBeLessThan(0.1);
});

describe("log", () => {
  it("keeps arrival order for events at the same time", () => {
    const log = createLog();
    for (const type of ["one", "two", "three"]) log.push({ type, at: 5 });
    expect(log.events.map((e) => e.type)).toEqual(["one", "two", "three"]);
  });

  it("rejects times and saved files it can't use", () => {
    expect(() => createLog().push({ type: "x", at: NaN })).toThrow(/needs a time/);
    expect(() => createLog({ version: 2 } as never)).toThrow(/can't read/);
  });
});

describe("scene", () => {
  it("applies delays, states and packets at the right time", () => {
    const log = createLog<Events>();
    log.push({ type: "state", at: 0, data: "busy" });
    log.push({ type: "send", at: 1000 });
    const player = createPlayer({ log, scene, clock: new ManualClock() });
    expect(player.frameAt(119).nodes.a!.state).toBe("idle");
    expect(player.frameAt(120).nodes.a!.state).toBe("busy");
    expect(player.frameAt(1059).packets).toEqual([]);
    expect(player.frameAt(1060).packets).toMatchObject([{ from: "a", to: "b", progress: 0 }]);
    expect(player.frameAt(1960).packets).toEqual([]);
    expect(player.state.duration).toBe(1960);
  });

  it("shows results without movement for reduced motion", () => {
    const log = createLog<Events>();
    log.push({ type: "move", at: 0, data: 100 });
    log.push({ type: "send", at: 10 });
    const player = createPlayer({ log, scene, clock: new ManualClock() });
    player.setReducedMotion(true);
    expect(player.frameAt(5).nodes.a!.values.x).toBe(100);
    expect(player.frameAt(100)).toMatchObject({ reduced: true, packets: [{ progress: 1 }] });
  });

  it("names the event and the nodes when a handler is wrong", () => {
    const log = createLog();
    log.push({ type: "oops", at: 0 });
    const broken = createScene({ nodes: ["api"], on: { oops: (_, s) => s.state("apx", "busy") } });
    expect(() => createPlayer({ log, scene: broken })).toThrow('"oops" failed: There is no node "apx". This scene has: api.');
  });
});
