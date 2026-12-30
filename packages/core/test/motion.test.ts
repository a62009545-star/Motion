import { describe, expect, it } from "vitest";
import { cubicBezier, easeIn, easeInOut, easeOut, linear, spring } from "../src/index.ts";

describe("spring", () => {
  const cases = [
    ["bouncy", { stiffness: 170, damping: 8 }],
    ["critical", { stiffness: 100, damping: 20 }],
    ["default", {}],
    ["slow", { stiffness: 60, damping: 60 }],
    ["heavy", { stiffness: 200, damping: 20, mass: 4 }],
  ] as const;

  it.each(cases)("%s matches a step-by-step simulation", (_, options) => {
    const { stiffness = 170, damping = 26, mass = 1 }: { stiffness?: number; damping?: number; mass?: number } = options;
    for (const start of [0, 900, -400]) {
      const solved = spring(0, 100, start, options);
      let x = 0;
      let v = start;
      const h = 1e-5;
      for (let i = 1; i * h < 2; i++) {
        v += ((-stiffness * (x - 100) - damping * v) / mass) * h;
        x += v * h;
        if (i % 5000 !== 0 || i * h * 1000 >= solved.duration) continue;
        const { value, velocity } = solved.at(i * h * 1000);
        expect(Math.abs(value - x)).toBeLessThan(0.1);
        expect(Math.abs(velocity - v)).toBeLessThan(1);
      }
    }
  });

  it.each(cases)("%s has settled by its duration", (_, options) => {
    const solved = spring(0, 100, 300, options);
    expect(Math.abs(solved.at(solved.duration - 0.01).value - 100)).toBeLessThan(0.2);
    expect(solved.at(solved.duration)).toEqual({ value: 100, velocity: 0 });
  });

  it("does nothing when it's already there, and rejects impossible settings", () => {
    expect(spring(5, 5).duration).toBe(0);
    expect(() => spring(0, 1, 0, { damping: 0 })).toThrow(/above 0/);
  });
});

describe("easing", () => {
  it.each([linear, easeIn, easeOut, easeInOut, cubicBezier(0.22, 0.61, 0.36, 1)])("runs from 0 to 1 without going back", (ease) => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    for (let p = 0; p < 1; p += 0.01) expect(ease(p + 0.01)).toBeGreaterThanOrEqual(ease(p));
  });

  it("matches a known CSS curve", () => {
    // CSS "ease" at its halfway point.
    expect(cubicBezier(0.25, 0.1, 0.25, 1)(0.5)).toBeCloseTo(0.8024, 3);
  });
});
