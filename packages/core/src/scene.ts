import { type Easing, easeOut } from "./ease.ts";
import type { EventMap, EventOf, FlowEvent } from "./log.ts";
import { pacedGap, type PaceLimits } from "./pace.ts";
import { byStart, firstAfter } from "./search.ts";
import { Track, type Transition } from "./track.ts";

export type NodeSetup = {
  /** Default "idle". */
  state?: string;
  /** Starting numbers, such as `{ x: 0, opacity: 1 }`. Any you leave out start at 0, or 1 for scale and opacity. */
  values?: Record<string, number>;
};

export type PacketOptions = {
  /** Milliseconds. Default 400. */
  duration?: number;
  /** Milliseconds to wait after the event. Default 0. */
  delay?: number;
  /** Default `easeOut`. */
  ease?: Easing;
  label?: string;
};

/** What an event handler can do. Every call starts at the time of its event. */
export interface SceneActions {
  /** Puts a node in a named state. */
  state(node: string, state: string, options?: { delay?: number }): void;
  /** Sends a packet from one node to another. */
  packet(from: string, to: string, options?: PacketOptions): void;
  /** Moves a node's numbers to new values. */
  to(node: string, values: Record<string, number>, transition?: Transition): void;
}

/**
 * Must do the same thing every time it sees the same event: no clocks,
 * random numbers or requests. Rewinding depends on it.
 */
export type SceneHandlers<E extends EventMap> = {
  // Written as a method so scenes without declared event types still accept handlers.
  [K in keyof E & string]?: { handle(event: EventOf<E, K>, scene: SceneActions): void }["handle"];
};

export interface Scene<E extends EventMap = EventMap> {
  readonly nodes: Readonly<Record<string, NodeSetup>>;
  readonly on: SceneHandlers<E>;
}

export type NodeFrame = {
  readonly state: string;
  readonly values: Readonly<Record<string, number>>;
};

export type PacketFrame = {
  /** Stays the same for one packet's whole trip. */
  readonly id: number;
  readonly from: string;
  readonly to: string;
  /** From 0 at the sender to 1 at the receiver. */
  readonly progress: number;
  readonly label: string | undefined;
};

/** Everything needed to draw one moment. */
export type Frame<E extends EventMap = EventMap> = {
  readonly time: number;
  /** The latest event at this moment. */
  readonly event: FlowEvent<E> | undefined;
  readonly nodes: Readonly<Record<string, NodeFrame>>;
  readonly packets: readonly PacketFrame[];
  /** True when the frame was made for reduced motion: show packets without moving them. */
  readonly reduced: boolean;
};

export type Mark<E extends EventMap = EventMap> = { readonly time: number; readonly event: FlowEvent<E> };

export function createScene<E extends EventMap = EventMap>(options: {
  nodes: readonly string[] | Record<string, NodeSetup>;
  on: SceneHandlers<E>;
}): Scene<E> {
  const { nodes, on } = options;
  return {
    nodes: Array.isArray(nodes)
      ? Object.fromEntries((nodes as readonly string[]).map((id) => [id, {}]))
      : (nodes as Record<string, NodeSetup>),
    on,
  };
}

type StateChange = { start: number; state: string };
type Packet = { start: number; id: number; from: string; to: string; duration: number; ease: Easing; label: string | undefined };
type NodeRecord = { initial: string; states: StateChange[]; tracks: Map<string, Track> };

const startsAtOne = new Set(["scale", "opacity"]);

/** A scene worked out for one list of events. `frame(time)` depends on nothing else. */
export class Recording<E extends EventMap = EventMap> {
  readonly marks: Mark<E>[] = [];
  readonly #scene: Scene<E>;
  readonly #limits: PaceLimits;
  readonly #nodes = new Map<string, NodeRecord>();
  readonly #packets: Packet[] = [];
  #longestPacket = 0;
  #packetEnd = 0;
  #nextPacket = 0;

  constructor(scene: Scene<E>, limits: PaceLimits, events: readonly FlowEvent<E>[]) {
    this.#scene = scene;
    this.#limits = limits;
    for (const [id, { state = "idle", values = {} }] of Object.entries(scene.nodes)) {
      const tracks = new Map(Object.entries(values).map(([name, value]) => [name, new Track(value)]));
      this.#nodes.set(id, { initial: state, states: [], tracks });
    }
    for (const event of events) this.append(event);
  }

  /** The end of the last event or movement. */
  get duration(): number {
    return (this.#duration ??= this.#findEnd());
  }
  #duration: number | undefined;

  #findEnd(): number {
    let end = Math.max(this.marks.at(-1)?.time ?? 0, this.#packetEnd);
    for (const { states, tracks } of this.#nodes.values()) {
      end = Math.max(end, states.at(-1)?.start ?? 0);
      for (const track of tracks.values()) end = Math.max(end, track.end);
    }
    return end;
  }

  /** Adds an event that is not earlier than any event already here. */
  append(event: FlowEvent<E>): void {
    this.#duration = undefined;
    const last = this.marks.at(-1);
    const time = last ? last.time + pacedGap(event.at - last.event.at, this.#limits) : 0;
    this.marks.push({ time, event });

    const handler = this.#scene.on[event.type as keyof E & string] as
      | ((event: FlowEvent<E>, scene: SceneActions) => void)
      | undefined;
    if (!handler) return;
    try {
      handler(event, this.#actions(time));
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : String(cause);
      throw new Error(`The handler for "${event.type}" failed: ${reason}`, { cause });
    }
  }

  frame(time: number, reduced = false): Frame<E> {
    const nodes: Record<string, NodeFrame> = {};
    for (const [id, { initial, states, tracks }] of this.#nodes) {
      const values: Record<string, number> = {};
      for (const [name, track] of tracks) values[name] = track.value(time, reduced);
      nodes[id] = { state: states[firstAfter(states, time, byStart) - 1]?.state ?? initial, values };
    }

    const packets: PacketFrame[] = [];
    for (let i = firstAfter(this.#packets, time, byStart) - 1; i >= 0; i--) {
      const { start, id, from, to, duration, ease, label } = this.#packets[i]!;
      if (start + this.#longestPacket <= time) break;
      if (start + duration <= time) continue;
      packets.push({ id, from, to, label, progress: reduced ? 1 : ease((time - start) / duration) });
    }
    packets.reverse();

    const passed = firstAfter(this.marks, time, (mark) => mark.time);
    return { time, event: this.marks[passed - 1]?.event, nodes, packets, reduced };
  }

  #node(id: string): NodeRecord {
    const node = this.#nodes.get(id);
    if (!node) throw new Error(`There is no node "${id}". This scene has: ${[...this.#nodes.keys()].join(", ")}.`);
    return node;
  }

  #actions(time: number): SceneActions {
    const startAfter = (delay = 0) => {
      if (!(delay >= 0)) throw new RangeError(`A delay can't be ${delay}.`);
      return time + delay;
    };
    return {
      state: (id, state, { delay } = {}) => {
        const { states } = this.#node(id);
        const start = startAfter(delay);
        states.splice(firstAfter(states, start, byStart), 0, { start, state });
      },
      packet: (from, to, { duration = 400, delay, ease = easeOut, label } = {}) => {
        this.#node(from);
        this.#node(to);
        if (!(duration > 0)) throw new RangeError(`A packet's duration can't be ${duration}.`);
        const start = startAfter(delay);
        const packet = { start, id: this.#nextPacket++, from, to, duration, ease, label };
        this.#packets.splice(firstAfter(this.#packets, start, byStart), 0, packet);
        this.#longestPacket = Math.max(this.#longestPacket, duration);
        this.#packetEnd = Math.max(this.#packetEnd, start + duration);
      },
      to: (id, values, transition = {}) => {
        const { tracks } = this.#node(id);
        for (const [name, value] of Object.entries(values)) {
          let track = tracks.get(name);
          if (!track) tracks.set(name, (track = new Track(startsAtOne.has(name) ? 1 : 0)));
          track.add(startAfter(transition.delay), value, transition);
        }
      },
    };
  }
}
