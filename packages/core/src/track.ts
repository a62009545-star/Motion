import { type Easing, easeOut } from "./ease.ts";
import { byStart, firstAfter } from "./search.ts";
import { type Motion, spring, type SpringOptions } from "./spring.ts";

export type Transition = {
  /** Milliseconds to wait after the event. Default 0. */
  delay?: number;
} & (
  | {
      /** Milliseconds. Default 400. */
      duration?: number;
      /** Default `easeOut`. */
      ease?: Easing;
      spring?: never;
    }
  | { spring: SpringOptions | true; duration?: never; ease?: never }
);

type Segment = {
  start: number;
  end: number;
  to: number;
  transition: Transition;
  value: (elapsed: number) => number;
  /** Units per second. */
  velocity: (elapsed: number) => number;
};

const STEP = 1e-4;

/** One number changing over time. Each change starts from wherever the last one had got to. */
export class Track {
  readonly #initial: number;
  readonly #segments: Segment[] = [];

  constructor(initial: number) {
    this.#initial = initial;
  }

  get end(): number {
    return this.#segments.at(-1)?.end ?? 0;
  }

  add(start: number, to: number, transition: Transition): void {
    const index = firstAfter(this.#segments, start, byStart);
    this.#segments.splice(index, 0, { start, end: start, to, transition, value: () => to, velocity: () => 0 });
    // A delayed change may already sit after this one, so work out those again too.
    for (let i = index; i < this.#segments.length; i++) this.#solve(i);
  }

  value(time: number, reduced = false): number {
    const segment = this.#segments[firstAfter(this.#segments, time, byStart) - 1];
    if (!segment) return this.#initial;
    return reduced || time >= segment.end ? segment.to : segment.value(time - segment.start);
  }

  /** Where the change before `index` has got to when `index` starts. */
  #handover(index: number): Motion {
    const { start } = this.#segments[index]!;
    const before = this.#segments[index - 1];
    if (!before) return { value: this.#initial, velocity: 0 };
    if (start >= before.end) return { value: before.to, velocity: 0 };
    const elapsed = start - before.start;
    return { value: before.value(elapsed), velocity: before.velocity(elapsed) };
  }

  #solve(index: number): void {
    const segment = this.#segments[index]!;
    const { to, transition, start } = segment;
    const from = this.#handover(index);

    if (transition.spring) {
      const options = transition.spring === true ? {} : transition.spring;
      const solved = spring(from.value, to, from.velocity, options);
      segment.end = start + solved.duration;
      segment.value = (elapsed) => solved.at(elapsed).value;
      segment.velocity = (elapsed) => solved.at(elapsed).velocity;
      return;
    }

    const { duration = 400, ease = easeOut } = transition;
    if (!(duration >= 0)) throw new RangeError(`A duration can't be ${duration}.`);
    const distance = to - from.value;
    segment.end = start + duration;
    segment.value = (elapsed) => from.value + distance * ease(elapsed / duration);
    segment.velocity = (elapsed) => {
      const near = Math.max(0, elapsed / duration - STEP);
      const far = Math.min(1, elapsed / duration + STEP);
      return (distance * (ease(far) - ease(near)) * 1000) / ((far - near) * duration);
    };
  }
}
