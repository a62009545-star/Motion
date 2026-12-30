/** Maps each event type to the data it carries. */
export type EventMap = Record<string, unknown>;

export type EventOf<E extends EventMap, K extends keyof E & string> = {
  readonly type: K;
  readonly at: number;
  readonly id: number;
  readonly data: E[K];
};

export type FlowEvent<E extends EventMap = EventMap> = { [K in keyof E & string]: EventOf<E, K> }[keyof E & string];

type DataField<D> = undefined extends D ? { data?: D } : { data: D };

/** What you pass to `push`. `at` is in milliseconds and defaults to now. */
export type NewEvent<E extends EventMap = EventMap> = {
  [K in keyof E & string]: { type: K; at?: number } & DataField<E[K]>;
}[keyof E & string];

export type SavedLog = {
  version: 1;
  events: { type: string; at: number; data?: unknown }[];
};

export type LogChange<E extends EventMap = EventMap> =
  | { kind: "add"; event: FlowEvent<E>; late: boolean }
  | { kind: "clear" };

export interface EventLog<E extends EventMap = EventMap> {
  /** Events in time order. Events with equal times keep the order they arrived in. */
  readonly events: readonly FlowEvent<E>[];
  push(event: NewEvent<E>): FlowEvent<E>;
  clear(): void;
  subscribe(listener: (change: LogChange<E>) => void): () => void;
  /** Event data must be JSON-safe for a saved log to load back unchanged. */
  toJSON(): SavedLog;
}

/** Creates an event log, empty or from the result of `toJSON()`. */
export function createLog<E extends EventMap = EventMap>(saved?: SavedLog): EventLog<E> {
  const events: FlowEvent<E>[] = [];
  const listeners = new Set<(change: LogChange<E>) => void>();
  let nextId = 0;

  function insert(type: string, at: number, data: unknown): { event: FlowEvent<E>; late: boolean } {
    if (!Number.isFinite(at)) throw new TypeError(`Event "${type}" needs a time in milliseconds, but got ${at}.`);
    const event = Object.freeze({ type, at, id: nextId++, data }) as FlowEvent<E>;
    let index = events.length;
    while (index > 0 && events[index - 1]!.at > at) index--;
    const late = index < events.length;
    events.splice(index, 0, event);
    return { event, late };
  }

  if (saved) {
    if (saved.version !== 1 || !Array.isArray(saved.events)) {
      throw new TypeError("This saved log has a format this version of FlowMotion can't read.");
    }
    for (const { type, at, data } of saved.events) insert(type, at, data);
  }

  return {
    events,
    push(input) {
      const { event, late } = insert(input.type, input.at ?? Date.now(), input.data);
      for (const listener of [...listeners]) listener({ kind: "add", event, late });
      return event;
    },
    clear() {
      events.length = 0;
      for (const listener of [...listeners]) listener({ kind: "clear" });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    toJSON: () => ({
      version: 1,
      events: events.map(({ type, at, data }) => (data === undefined ? { type, at } : { type, at, data })),
    }),
  };
}
