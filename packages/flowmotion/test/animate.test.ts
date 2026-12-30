// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { animate, linear, stagger, timeline } from "../src/index.ts";

let now = 0;
let queue: FrameRequestCallback[] = [];
let reduce = false;
beforeEach(() => {
  now = 0;
  queue = [];
  reduce = false;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => queue.push(callback));
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("matchMedia", () => ({ matches: reduce }));
  document.body.innerHTML = `<i class="a"></i><i class="a"></i><i class="a"></i>`;
});
afterEach(() => {
  pass(20_000);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function pass(ms: number) {
  for (let left = ms; left > 0 && queue.length > 0; left -= 10) {
    now += Math.min(10, left);
    for (const callback of queue.splice(0)) callback(now);
  }
}
const items = () => [...document.querySelectorAll<HTMLElement>(".a")];
const x = (element = items()[0]!) => parseFloat(element.style.getPropertyValue("translate"));
const line = { duration: 100, ease: linear };

it("moves, ends exactly on the value and resolves", async () => {
  const run = animate(".a", { x: 100, opacity: [0, 1] }, line);
  expect(items()[0]!.style.opacity).toBe("0");
  pass(50);
  expect(x()).toBeCloseTo(50);
  pass(60);
  expect(items().map((element) => x(element))).toEqual([100, 100, 100]);
  expect(run.playing).toBe(false);
  await run.finished;
});

it("staggers", () => {
  animate(".a", { x: [0, 100] }, { ...line, delay: stagger(50) });
  pass(100);
  expect(items().map((element) => Math.round(x(element)))).toEqual([100, 50, 0]);
  expect([0, 1, 2, 3].map((i) => stagger(10, { from: "center" })(i, 4))).toEqual([10, 0, 0, 10]);
  expect([0, 1, 2].map((i) => stagger(10, { from: "end" })(i, 3))).toEqual([20, 10, 0]);
});

it("pauses, seeks, reverses and restarts", () => {
  const run = animate(".a", { x: [0, 100] }, line);
  pass(30);
  run.pause();
  pass(50);
  expect(x()).toBeCloseTo(30);
  run.seek(80);
  expect(x()).toBeCloseTo(80);
  run.reverse();
  pass(50);
  expect(x()).toBeCloseTo(30);
  pass(50);
  expect(x()).toBe(0);
  run.restart();
  pass(10);
  expect(x()).toBeCloseTo(10);
});

it("repeats back and forth", () => {
  const run = animate(".a", { x: [0, 100] }, { ...line, repeat: 1, alternate: true });
  pass(150);
  expect(x()).toBeCloseTo(50);
  pass(100);
  expect(x()).toBe(0);
  expect(run.playing).toBe(false);
});

it("takes over from a running move without a jump, and keeps a spring's speed", () => {
  animate(".a", { x: [0, 300] }, { spring: true });
  pass(100);
  const before = x();
  pass(10);
  const step = x() - before;
  animate(".a", { x: 0 }, { spring: true });
  const taken = x();
  expect(taken).toBeCloseTo(before + step);
  pass(10);
  expect(x() - taken).toBeGreaterThan(step * 0.5);
  pass(3000);
  expect(x()).toBe(0);
});

it("runs timeline steps in order, with gaps and overlaps", async () => {
  const run = timeline()
    .add(".a:first-child", { x: 100 }, line)
    .add(".a:last-child", { x: 100 }, { ...line, gap: -50 })
    .add(".a:first-child", { x: 0 }, line);
  await Promise.resolve();
  expect(run.duration).toBe(250);
  run.pause().seek(100);
  expect([x(items()[0]), x(items()[2])]).toEqual([100, 50]);
  run.seek(200);
  expect(x(items()[0])).toBeCloseTo(50);
  run.seek(0);
  expect(x(items()[0])).toBe(0);
});

it("blends colours and lengths, and ends on what you wrote", () => {
  const [first] = items();
  first!.style.width = "10px";
  animate(first, { width: "30px", backgroundColor: ["rgb(0, 0, 0)", "rgb(100, 200, 50)"] }, line);
  pass(50);
  expect(first!.style.width).toBe("20px");
  expect(first!.style.backgroundColor.replaceAll(" ", "")).toMatch(/^rgba?\(50,100,25(,1)?\)$/);
  pass(60);
  expect(first!.style.width).toBe("30px");
});

it("puts styles back when cancelled", () => {
  items()[0]!.style.opacity = "0.5";
  const run = animate(".a", { opacity: 1, x: 50 }, line);
  pass(50);
  run.cancel();
  expect(items()[0]!.style.opacity).toBe("0.5");
  expect(items()[0]!.style.getPropertyValue("translate")).toBe("");
});

it("skips movement but keeps fades for reduced motion", () => {
  reduce = true;
  animate(".a", { x: [0, 100], opacity: [0, 1] }, line);
  pass(50);
  expect(x()).toBe(100);
  expect(Number(items()[0]!.style.opacity)).toBeCloseTo(0.5);
});

it("does nothing for a missing element, and explains a wrong value", () => {
  expect(animate(null, { x: 1 }).duration).toBe(0);
  expect(() => animate(".a", { x: "fast" as never })).toThrow('"x" needs a number, but got fast.');
});
