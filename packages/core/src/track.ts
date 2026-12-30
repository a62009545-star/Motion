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

type Segment = { start: number; end: number; to: number; transition: Transition; at: (elapsed: number) => Motion };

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
    this.#segments.splice(index, 0, { start, end: start, to, transition, at: () => ({ value: to, velocity: 0 }) });
    // A delayed change may already sit after this one, so work out those again too.
    for (let i = index; i < this.#segments.length; i++) this.#solve(i);
  }

  sample(time: number, reduced = false): Motion {
    return this.#sample(firstAfter(this.#segments, time, byStart) - 1, time, reduced);
  }

  #sample(index: number, time: number, reduced: boolean): Motion {
    const segment = this.#segments[index];
    if (!segment) return { value: this.#initial, velocity: 0 };
    if (reduced || time >= segment.end) return { value: segment.to, velocity: 0 };
    return segment.at(time - segment.start);
  }

  #solve(index: number): void {
    const segment = this.#segments[index]!;
    const { to, transition, start } = segment;
    const from = this.#sample(index - 1, start, false);

    if (transition.spring) {
      const options = transition.spring === true ? {} : transition.spring;
      const solved = spring(from.value, to, from.velocity, options);
      segment.end = start + solved.duration;
      segment.at = solved.at;
      return;
    }

    const { duration = 400, ease = easeOut } = transition;
    if (!(duration >= 0)) throw new RangeError(`A duration can't be ${duration}.`);
    const distance = to - from.value;
    segment.end = start + duration;
    segment.at = (elapsed) => {
      const p = elapsed / duration;
      const near = Math.max(0, p - STEP);
      const far = Math.min(1, p + STEP);
      const slope = (ease(far) - ease(near)) / (far - near);
      return { value: from.value + distance * ease(p), velocity: (distance * slope * 1000) / duration };
    };
  }
}
