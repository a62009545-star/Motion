import type { EventLog, EventMap, FlowEvent } from "./log.ts";
import { type Pace, pacedGap, paceLimits } from "./pace.ts";
import { type Frame, type Mark, Recording, type Scene } from "./scene.ts";

/** Where the player gets time from. Replace it in tests. */
export type Clock = {
  /** Milliseconds, always moving forwards. */
  now(): number;
  request(callback: () => void): unknown;
  cancel(handle: unknown): void;
};

export type PlayerState = {
  readonly time: number;
  readonly duration: number;
  readonly status: "playing" | "paused";
  /** True while the player follows new events as they arrive. */
  readonly live: boolean;
  /** 1 is normal speed, 0.5 is half, and negative numbers play backwards. */
  readonly rate: number;
};

export type PlayerOptions<E extends EventMap = EventMap> = {
  log: EventLog<E>;
  scene: Scene<E>;
  pace?: Pace;
  rate?: number;
  /** Where to begin, in milliseconds. Default 0. */
  startAt?: number;
  /** Called when an event arrives out of order, because the picture after it may have changed. */
  onLate?: (event: FlowEvent<E>) => void;
  clock?: Clock;
};

export interface Player<E extends EventMap = EventMap> {
  readonly state: PlayerState;
  /** The picture right now. */
  readonly frame: Frame<E>;
  /** Every event with its time on screen, for drawing a timeline. */
  readonly marks: readonly Mark<E>[];
  /** The picture at any time, without moving the player. */
  frameAt(time: number): Frame<E>;
  /** Plays from here, or from the start if it's already at the end. */
  play(): void;
  pause(): void;
  /** Moves to a time. Leaves live mode. */
  seek(time: number): void;
  setRate(rate: number): void;
  /** Jumps to the newest event and follows new ones. */
  goLive(): void;
  /** Stops the clock without changing `status`. Call the result to carry on. */
  suspend(): () => void;
  setReducedMotion(reduced: boolean): void;
  subscribe(listener: () => void): () => void;
  /** Stops playing and stops listening to the log. */
  destroy(): void;
}

const browserClock: Clock = {
  now: () => performance.now(),
  request: (callback) =>
    typeof requestAnimationFrame === "function" ? requestAnimationFrame(callback) : setTimeout(callback, 16),
  cancel: (handle) => {
    if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(handle as number);
    else clearTimeout(handle as ReturnType<typeof setTimeout>);
  },
};

/** A longer gap between frames means the tab was hidden, so a replay waits instead of jumping. */
const LONGEST_STEP = 100;

export function createPlayer<E extends EventMap = EventMap>(options: PlayerOptions<E>): Player<E> {
  const { log, scene, onLate, clock = browserClock } = options;
  const limits = paceLimits(options.pace);
  const listeners = new Set<() => void>();
  const suspensions = new Set<symbol>();

  let recording = new Recording(scene, limits, log.events);
  let time = Math.min(Math.max(options.startAt ?? 0, 0), recording.duration);
  let playing = false;
  let live = false;
  let rate = checkRate(options.rate ?? 1);
  let reduced = false;
  let lastTick = 0;
  let lastArrival = clock.now();
  let handle: unknown;
  let ticking = false;

  let state: PlayerState | undefined;
  let frame: Frame<E> | undefined;

  const end = () => Math.max(recording.duration, live ? time : 0);

  /** The furthest a live player may go: the next event can't be placed earlier than this. */
  function liveEdge(): number {
    const last = recording.marks.at(-1);
    return last ? last.time + pacedGap(clock.now() - lastArrival, { min: 0, max: limits.max }) : 0;
  }

  function changed() {
    state = undefined;
    frame = undefined;
    for (const listener of [...listeners]) listener();
  }

  function schedule() {
    const shouldTick = playing && suspensions.size === 0;
    if (shouldTick === ticking) return;
    ticking = shouldTick;
    if (ticking) {
      lastTick = clock.now();
      handle = clock.request(tick);
    } else {
      clock.cancel(handle);
    }
  }

  function tick() {
    const now = clock.now();
    const elapsed = now - lastTick;
    lastTick = now;
    const before = time;

    if (live) {
      time = Math.max(time, Math.min(time + elapsed * rate, liveEdge()));
    } else {
      const next = time + Math.min(elapsed, LONGEST_STEP) * rate;
      time = Math.min(Math.max(next, 0), recording.duration);
      if (time !== next || (rate > 0 && time === recording.duration)) playing = false;
    }

    if (playing) handle = clock.request(tick);
    else ticking = false;
    if (time !== before || !playing) changed();
  }

  const unsubscribe = log.subscribe((change) => {
    if (change.kind === "clear") {
      recording = new Recording(scene, limits, []);
      time = 0;
    } else {
      if (change.late) recording = new Recording(scene, limits, log.events);
      else {
        recording.append(change.event);
        lastArrival = clock.now();
      }
      time = Math.min(time, end());
      if (change.late) onLate?.(change.event);
    }
    changed();
  });

  return {
    get state() {
      return (state ??= { time, duration: end(), status: playing ? "playing" : "paused", live, rate });
    },
    get frame() {
      return (frame ??= recording.frame(time, reduced));
    },
    get marks() {
      return recording.marks;
    },
    frameAt: (at) => recording.frame(at, reduced),
    play() {
      if (playing) return;
      if (!live && rate > 0 && time >= recording.duration) time = 0;
      if (!live && rate < 0 && time <= 0) time = recording.duration;
      playing = true;
      schedule();
      changed();
    },
    pause() {
      if (!playing) return;
      playing = false;
      schedule();
      changed();
    },
    seek(to) {
      if (Number.isNaN(to)) throw new TypeError("seek needs a time in milliseconds, but got NaN.");
      live = false;
      time = Math.min(Math.max(to, 0), recording.duration);
      changed();
    },
    setRate(to) {
      rate = checkRate(to);
      if (rate < 0) live = false;
      changed();
    },
    goLive() {
      if (rate < 0) rate = 1;
      live = true;
      playing = true;
      time = Math.max(liveEdge(), 0);
      schedule();
      changed();
    },
    suspend() {
      const key = Symbol();
      suspensions.add(key);
      schedule();
      return () => {
        suspensions.delete(key);
        schedule();
      };
    },
    setReducedMotion(to) {
      if (to === reduced) return;
      reduced = to;
      changed();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    destroy() {
      playing = false;
      schedule();
      unsubscribe();
      listeners.clear();
    },
  };
}

function checkRate(rate: number): number {
  if (!Number.isFinite(rate) || rate === 0) throw new RangeError(`Rate can't be ${rate}. Use pause() to stop.`);
  return rate;
}
