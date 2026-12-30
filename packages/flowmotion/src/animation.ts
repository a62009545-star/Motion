import { type Easing, easeOut } from "./ease.ts";
import { type Motion, spring, type SpringOptions } from "./spring.ts";
import {
  cssName, forgetParts, inlineName, isMovement, isPart, mixCss, readCss, readPart, resolveCss, rememberPlace, writePart,
} from "./style.ts";
import { findElements, type MotionElement, type Target } from "./target.ts";

type Value = number | string;
type Numbers = "x" | "y" | "scale" | "rotate" | "blur" | "opacity";
/**
 * Where to go. A list goes through each value, so `[0, 1]` starts at 0.
 * `x`, `y` and `blur` are pixels and `rotate` is degrees. Anything else is a CSS property.
 */
export type Props = { [K in Numbers]?: number | readonly number[] } & { [property: string]: Value | readonly Value[] };

/** One value for every element, or a function that gives each its own. */
export type PerElement = number | ((index: number, count: number) => number);

export type Options = {
  /** Milliseconds. Default 500. */
  duration?: number;
  /** Milliseconds, or `stagger(80)`. Default 0. */
  delay?: PerElement;
  /** Default `easeOut`. */
  ease?: Easing;
  /** `true` or your own settings. Replaces `duration` and `ease`. */
  spring?: boolean | SpringOptions;
};

export type PlayOptions = {
  /** Extra times to play. `Infinity` never stops. Default 0. */
  repeat?: number;
  /** Goes back and forth instead of starting over. */
  alternate?: boolean;
  /** Set to false to start paused. Default true. */
  autoplay?: boolean;
};

type Segment = {
  start: number;
  end: number;
  /** Draws the element `elapsed` milliseconds after the segment starts. */
  draw: (elapsed: number) => void;
  /** Number properties only, so an interrupted move can carry on from here. */
  motion?: (elapsed: number) => Motion;
  last: Value;
};

/** One property of one element, through the whole animation. */
class Track {
  readonly segments: Segment[] = [];
  readonly element: MotionElement;
  readonly name: string;
  readonly before: string;
  owner: Animation | undefined;

  constructor(element: MotionElement, name: string, before: string) {
    this.element = element;
    this.name = name;
    this.before = before;
  }

  draw(time: number): void {
    let current = this.segments[0]!;
    for (const segment of this.segments) if (segment.start <= time) current = segment;
    current.draw(Math.min(Math.max(time, current.start), current.end) - current.start);
  }

  motionAt(time: number): Motion | undefined {
    const segment = this.segments.findLast(({ start }) => start <= time);
    return segment?.motion?.(Math.min(time, segment.end) - segment.start);
  }
}

/** Which track is moving each property now, so a new animation can take over from it. */
const owners = new WeakMap<Element, Map<string, Track>>();

const running = new Set<Animation>();
let frame = 0;
let last = 0;
/** A longer gap means the tab was hidden, so animations wait instead of jumping. */
const LONGEST_STEP = 100;

function tick(now: number) {
  const step = Math.min(LONGEST_STEP, Math.max(0, now - last));
  last = now;
  for (const animation of [...running]) animation.advance(step);
  frame = running.size > 0 ? requestAnimationFrame(tick) : 0;
}

const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What `animate` and `timeline` give you. Times are in milliseconds. */
export class Animation {
  readonly #tracks = new Map<MotionElement, Map<string, Track>>();
  readonly #reduced = reducedMotion();
  readonly #options: PlayOptions;
  readonly #listeners = new Set<() => void>();
  #duration = 0;
  #time = 0;
  #rate = 1;
  #finish = Promise.withResolvers<void>();
  #settled = false;
  /** Paused or cancelled before a timeline had the chance to start by itself. */
  #early: "paused" | "cancelled" | undefined;

  constructor(options: PlayOptions = {}) {
    this.#options = options;
  }

  /** The length of one play. */
  get duration(): number {
    return this.#duration;
  }

  /** The place in the current play, from 0 to `duration`. */
  get time(): number {
    return this.#place();
  }

  get playing(): boolean {
    return running.has(this);
  }

  /** Resolves when it reaches the end or is cancelled. */
  get finished(): Promise<void> {
    return this.#finish.promise;
  }

  /** Plays forwards from here, or from the start if it's at the end. */
  play(): this {
    this.#rate = 1;
    if (this.#time >= this.#total) this.#time = 0;
    return this.#run();
  }

  /** Plays backwards from here, or from the end if it's at the start. */
  reverse(): this {
    this.#rate = -1;
    if (this.#time <= 0) this.#time = Number.isFinite(this.#total) ? this.#total : this.#duration;
    return this.#run();
  }

  pause(): this {
    this.#early = "paused";
    running.delete(this);
    this.#changed();
    return this;
  }

  restart(): this {
    this.#time = 0;
    return this.play();
  }

  /** Moves to a time without changing whether it's playing. */
  seek(time: number): this {
    if (Number.isNaN(time)) throw new TypeError("seek needs a time in milliseconds, but got NaN.");
    this.#time = Math.min(Math.max(time, 0), this.#total);
    this.#claim();
    this.#draw();
    this.#changed();
    return this;
  }

  /** Stops and puts back the styles from before. Use it to clean up, in a React effect for example. */
  cancel(): void {
    this.#early = "cancelled";
    running.delete(this);
    for (const track of this.#each()) {
      if (track.owner !== this) continue;
      track.element.style.setProperty(inlineName(track.name), track.before);
      forgetParts(track.element);
      owners.get(track.element)?.delete(track.name);
      track.owner = undefined;
    }
    this.#settle();
    this.#changed();
  }

  /** Calls you on every frame and change. Returns a function that stops it. */
  onChange(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => void this.#listeners.delete(listener);
  }

  /** @internal Adds a move and returns when it ends. */
  addMove(target: Target, props: Props, options: Options, at: number): number {
    const elements = findElements(target);
    let end = at;
    elements.forEach((element, index) => {
      const { delay = 0 } = options;
      const start = at + (typeof delay === "function" ? delay(index, elements.length) : delay);
      if (!(start >= 0)) throw new RangeError(`A move can't start at ${start}.`);
      for (const [name, value] of Object.entries(props)) {
        end = Math.max(end, this.#addProp(element, name, value, options, start));
      }
    });
    this.#duration = Math.max(this.#duration, end);
    return end;
  }

  /** @internal */
  begin(): this {
    if (this.#early === "cancelled" || this.playing) return this;
    if (this.#options.autoplay === false || this.#early === "paused") {
      this.#claim();
      this.#draw();
    } else this.play();
    return this;
  }

  /** @internal */
  advance(step: number): void {
    const next = this.#time + step * this.#rate;
    this.#time = Math.min(Math.max(next, 0), this.#total);
    this.#draw();
    const ended = this.#rate > 0 ? this.#time >= this.#total : this.#time <= 0;
    if (ended) {
      running.delete(this);
      this.#settle();
    }
    this.#changed();
  }

  #settle(): void {
    this.#settled = true;
    this.#finish.resolve();
  }

  get #total(): number {
    return this.#duration === 0 ? 0 : this.#duration * (1 + (this.#options.repeat ?? 0));
  }

  #place(): number {
    if (this.#duration === 0) return 0;
    // The very end belongs to the last play, not to the start of another.
    const play = Math.max(0, Math.ceil(this.#time / this.#duration) - 1);
    const time = this.#time - play * this.#duration;
    return this.#options.alternate && play % 2 === 1 ? this.#duration - time : time;
  }

  #run(): this {
    this.#claim();
    this.#draw();
    if (this.#settled) {
      this.#finish = Promise.withResolvers<void>();
      this.#settled = false;
    }
    running.add(this);
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    this.#changed();
    return this;
  }

  *#each(): Iterable<Track> {
    for (const tracks of this.#tracks.values()) yield* tracks.values();
  }

  #claim(): void {
    for (const track of this.#each()) {
      let owned = owners.get(track.element);
      if (!owned) owners.set(track.element, (owned = new Map()));
      const other = owned.get(track.name);
      if (other && other !== track) other.owner = undefined;
      owned.set(track.name, track);
      track.owner = this;
    }
  }

  #draw(): void {
    const time = this.#place();
    for (const track of this.#each()) {
      const free = !owners.get(track.element)?.has(track.name);
      if (track.owner === this || free) track.draw(this.#reduced && isMovement(track.name) ? Infinity : time);
    }
  }

  #changed(): void {
    for (const listener of [...this.#listeners]) listener();
  }

  #addProp(element: MotionElement, name: string, value: Value | readonly Value[], options: Options, start: number): number {
    let tracks = this.#tracks.get(element);
    if (!tracks) this.#tracks.set(element, (tracks = new Map()));
    let track = tracks.get(name);
    const other = owners.get(element)?.get(name);
    if (!track) {
      // Taking over an unfinished move also takes over the styles it would have put back.
      const unfinished = other?.owner && !other.owner.#settled;
      track = new Track(element, name, unfinished ? other.before : element.style.getPropertyValue(inlineName(name)));
      tracks.set(name, track);
    }

    if (name === "x" || name === "y") rememberPlace(element);
    const values = Array.isArray(value) ? [...(value as readonly Value[])] : [value as Value];
    const previous = track.segments.at(-1);
    let velocity = 0;
    if (values.length === 1) {
      if (previous) values.unshift(previous.last);
      else {
        const motion = other?.owner?.playing ? other.motionAt(other.owner.time) : undefined;
        // Played backwards, the old speed doesn't apply.
        if (motion && other!.owner!.#rate > 0) velocity = motion.velocity;
        values.unshift(motion ? motion.value : isPart(name) ? readPart(element, name) : readCss(element, name));
      }
    }

    const steps = values.length - 1;
    for (let i = 0; i < steps; i++) {
      const segment = makeSegment(element, name, values[i]!, values[i + 1]!, options, steps, i === 0 ? velocity : 0);
      segment.start += start;
      segment.end += start;
      track.segments.push(segment);
      start = segment.end;
    }
    return start;
  }
}

function makeSegment(
  element: MotionElement, name: string, from: Value, to: Value, options: Options, steps: number, velocity: number,
): Segment {
  const { duration: whole = 500, ease = easeOut } = options;
  if (!(whole >= 0)) throw new RangeError(`A duration can't be ${whole}.`);
  const settings = options.spring === true ? {} : options.spring;
  const numeric = isPart(name) || name === "opacity";

  if (numeric) {
    const [a, b] = [Number(from), Number(to)];
    if (Number.isNaN(a) || Number.isNaN(b)) throw new TypeError(`"${name}" needs a number, but got ${Number.isNaN(b) ? to : from}.`);
    const write = isPart(name)
      ? (value: number) => writePart(element, name, value)
      : (value: number) => element.style.setProperty(name, String(value));
    let motion: (elapsed: number) => Motion;
    let duration = whole / steps;
    if (settings) {
      const solved = spring(a, b, velocity, settings);
      ({ duration } = solved);
      motion = solved.at;
    } else {
      const value = (elapsed: number) => (elapsed >= duration ? b : a + (b - a) * ease(elapsed / duration));
      motion = (elapsed) => {
        const near = Math.max(0, elapsed - 1);
        return { value: value(elapsed), velocity: elapsed > 0 ? ((value(elapsed) - value(near)) * 1000) / (elapsed - near) : 0 };
      };
    }
    return { start: 0, end: duration, last: b, motion, draw: (elapsed) => write(motion(elapsed).value) };
  }

  const mix = mixCss(resolveCss(element, name, from), resolveCss(element, name, to));
  const solved = settings && spring(0, 1, 0, settings);
  const duration = solved ? solved.duration : whole / steps;
  const property = cssName(name);
  return {
    start: 0,
    end: duration,
    last: to,
    // Ends on exactly what you wrote, so `50%` stays 50% when the page is resized.
    draw: (elapsed) =>
      element.style.setProperty(
        property,
        elapsed >= duration ? String(to) : mix(solved ? solved.at(elapsed).value : ease(elapsed / duration)),
      ),
  };
}

/** Moves elements to new values, straight away. */
export function animate(target: Target, props: Props, options: Options & PlayOptions = {}): Animation {
  const animation = new Animation(options);
  animation.addMove(target, props, options, 0);
  return animation.begin();
}

export type StepOptions = Options & {
  /** Start at this time, in milliseconds from the beginning. */
  at?: number;
  /** Wait this long after the step before ends. A negative gap overlaps it. Default 0. */
  gap?: number;
};

export class Timeline extends Animation {
  #end = 0;

  /** Adds a step after the one before. */
  add(target: Target, props: Props, options: StepOptions = {}): this {
    const at = options.at ?? Math.max(0, this.#end + (options.gap ?? 0));
    this.#end = this.addMove(target, props, options, at);
    return this;
  }
}

/** Several steps you control as one. It starts by itself once you've added them. */
export function timeline(options: PlayOptions = {}): Timeline {
  const made = new Timeline(options);
  queueMicrotask(() => made.begin());
  return made;
}
