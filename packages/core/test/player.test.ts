import { describe, expect, it, vi } from "vitest";
import { createLog, createPlayer } from "../src/index.ts";
import { type Events, ManualClock, scene } from "./helpers.ts";

function setup(options: { times?: number[]; pace?: { min?: number; max?: number }; rate?: number } = {}) {
  const { times = [0, 1000], ...rest } = options;
  const clock = new ManualClock();
  const log = createLog<Events>();
  for (const at of times) log.push({ type: "plain", at });
  return { clock, log, player: createPlayer({ log, scene, clock, ...rest }) };
}

describe("playing", () => {
  it("plays to the end, stops, and starts again", () => {
    const { clock, player } = setup();
    player.play();
    clock.advance(500);
    expect(player.state).toMatchObject({ time: 500, status: "playing" });
    clock.advance(600);
    expect(player.state).toMatchObject({ time: 1000, status: "paused" });
    expect(clock.idle).toBe(true);
    player.play();
    expect(player.state.time).toBe(0);
  });

  it("pauses, seeks within the recording and plays on", () => {
    const { clock, player } = setup();
    player.play();
    clock.advance(200);
    player.pause();
    clock.advance(200);
    expect(player.state.time).toBe(200);
    player.seek(9999);
    expect(player.state.time).toBe(1000);
    player.seek(-5);
    expect(player.state.time).toBe(0);
  });

  it("plays at other speeds and backwards", () => {
    const { clock, player } = setup({ rate: 0.5 });
    player.play();
    clock.advance(400);
    expect(player.state.time).toBe(200);
    player.setRate(-1);
    clock.advance(150);
    expect(player.state.time).toBe(50);
    clock.advance(100);
    expect(player.state).toMatchObject({ time: 0, status: "paused" });
    expect(() => player.setRate(0)).toThrow(/pause/);
  });

  it("waits while suspended, until every suspension ends", () => {
    const { clock, player } = setup();
    player.play();
    const one = player.suspend();
    const two = player.suspend();
    one();
    one();
    clock.advance(300);
    expect(player.state).toMatchObject({ time: 0, status: "playing" });
    two();
    clock.advance(300);
    expect(player.state.time).toBe(300);
  });

  it("doesn't leap ahead after the tab was hidden", () => {
    const { clock, player } = setup();
    player.play();
    clock.time += 60_000;
    clock.advance(10);
    expect(player.state.time).toBe(100);
  });
});

describe("pace", () => {
  it("stretches short gaps, shortens long ones and keeps the original times", () => {
    const { player } = setup({ times: [0, 40, 1040, 31_040], pace: { min: 400, max: 2000 } });
    expect(player.marks.map((m) => m.time)).toEqual([0, 400, 1400, 3400]);
    expect(player.marks.map((m) => m.event.at)).toEqual([0, 40, 1040, 31_040]);
    expect(() => setup({ pace: { min: 5, max: 1 } })).toThrow(/min <= max/);
  });
});

describe("live", () => {
  it("shows an event the moment it arrives after a quiet spell", () => {
    const { clock, log, player } = setup({ times: [0] });
    player.goLive();
    clock.advance(1500);
    log.push({ type: "plain", at: 1500 });
    expect(player.state.time).toBe(player.marks[1]!.time);
    clock.advance(20);
    expect(player.frame.event?.at).toBe(1500);
  });

  it("keeps recording while paused, then catches up", () => {
    const { clock, log, player } = setup({ times: [0] });
    player.goLive();
    clock.advance(100);
    player.pause();
    log.push({ type: "plain", at: 800 });
    log.push({ type: "plain", at: 1600 });
    clock.advance(500);
    expect(player.state.time).toBe(100);
    expect(player.state.duration).toBe(1600);
    player.goLive();
    expect(player.frame.event?.at).toBe(1600);
  });

  it("isn't pulled back by a late event, and reports it", () => {
    const clock = new ManualClock();
    const log = createLog<Events>();
    const onLate = vi.fn();
    const player = createPlayer({ log, scene, clock, onLate });
    log.push({ type: "plain", at: 0 });
    log.push({ type: "plain", at: 1000 });
    player.goLive();
    clock.advance(500);
    const { time } = player.state;
    log.push({ type: "plain", at: 300 });
    clock.advance(100);
    expect(player.state.time).toBe(time + 100);
    expect(onLate).toHaveBeenCalledOnce();
  });

  it("leaves live mode when you seek", () => {
    const { player } = setup();
    player.goLive();
    player.seek(100);
    expect(player.state.live).toBe(false);
  });
});

it("stops listening after destroy", () => {
  const { log, player } = setup();
  const listener = vi.fn();
  player.subscribe(listener);
  player.destroy();
  log.push({ type: "plain", at: 2000 });
  expect(listener).not.toHaveBeenCalled();
  expect(player.marks).toHaveLength(2);
});
