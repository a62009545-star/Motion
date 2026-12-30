// @vitest-environment happy-dom
import { beforeEach, expect, it, vi } from "vitest";
import { animate, hover, linear, press, reveal, stagger, timeline } from "../src/index.ts";
import { pass, settings, settle, withClock } from "./helpers.ts";

withClock();
beforeEach(() => {
  document.body.innerHTML = `<i class="a"></i><i class="a"></i><i class="a"></i>`;
});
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
  settings.reduce = true;
  animate(".a", { x: [0, 100], opacity: [0, 1] }, line);
  pass(50);
  expect(x()).toBe(100);
  expect(Number(items()[0]!.style.opacity)).toBeCloseTo(0.5);
});

it("does nothing for a missing element, and explains a wrong value", () => {
  expect(animate(null, { x: 1 }).duration).toBe(0);
  expect(() => animate(".a", { x: "fast" as never })).toThrow('"x" needs a number, but got fast.');
});

it("doesn't start a timeline that was cancelled or paused straight away", async () => {
  timeline().add(".a", { x: [50, 100] }, line).cancel();
  await Promise.resolve();
  expect(items()[0]!.style.getPropertyValue("translate")).toBe("");
  const run = timeline().add(".a", { x: [50, 100] }, line).pause();
  await Promise.resolve();
  expect([run.playing, x()]).toEqual([false, 50]);
});

it("puts back the first styles when it took over an unfinished move", () => {
  animate(".a", { opacity: [0, 1] }, { autoplay: false });
  animate(".a", { opacity: [0, 1] }, line).cancel();
  expect(items()[0]!.style.opacity).toBe("");
});

it("returns to the hover after a press, then to your stylesheet", async () => {
  const [first] = items();
  const remove = hover(first, { scale: 1.2, color: "rgb(255, 0, 0)" }, line);
  press(first, { scale: 0.9 }, line);
  const send = async (type: string) => {
    first!.dispatchEvent(new Event(type));
    await settle(200);
    return first!.style.scale;
  };
  expect(await send("pointerenter")).toBe("1.2");
  expect(await send("pointerdown")).toBe("0.9");
  expect(await send("pointerup")).toBe("1.2");
  expect(await send("pointerleave")).toBe("1");
  expect(first!.style.color).toBe("");
  remove();
  expect(await send("pointerenter")).toBe("1");
});

it("reveal: hides, then shows what came into view together", async () => {
  let enter: IntersectionObserverCallback = () => {};
  class Observer {
    constructor(callback: IntersectionObserverCallback) {
      enter = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", Observer);
  const entry = (target: Element, intersectionRatio: number) =>
    ({ target, intersectionRatio, isIntersecting: true, intersectionRect: { height: 10 }, rootBounds: { height: 900 } }) as unknown as IntersectionObserverEntry;
  const undo = reveal(".a", { ...line, delay: stagger(100) });
  const opacity = () => items().map((element) => element.style.opacity);
  expect(opacity()).toEqual(["0", "0", "0"]);
  enter([entry(items()[1]!, 0.5), entry(items()[2]!, 0.1)], {} as IntersectionObserver);
  pass(100);
  expect(opacity()).toEqual(["0", "1", "0"]);
  undo();
  expect(opacity()).toEqual(["", "", ""]);
});

it("reads the page before it writes anything, so big groups start fast", () => {
  const order: string[] = [];
  const read = globalThis.getComputedStyle;
  vi.stubGlobal("getComputedStyle", (element: Element) => (order.push("read"), read(element)));
  for (const { style } of items()) {
    const write = style.setProperty.bind(style);
    style.setProperty = (...args) => (order.push("write"), write(...args));
  }
  animate(".a", { x: 10, scale: 2, opacity: 0.5 }, line);
  expect(order).toContain("write");
  expect(order.lastIndexOf("read")).toBeLessThan(order.indexOf("write"));
});
