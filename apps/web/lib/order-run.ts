import { createLog, createPlayer, createScene } from "@flowmotion/core";

/** One request for an order, as a service might log it. */
type OrderEvents = {
  "client.sent": undefined;
  "api.received": undefined;
  "db.asked": undefined;
  "db.timedOut": undefined;
  "api.retried": undefined;
  "db.answered": undefined;
  "api.answered": undefined;
  "client.received": undefined;
};
export type OrderEvent = keyof OrderEvents;

const trip = 600;

const scene = createScene<OrderEvents>({
  nodes: ["client", "api", "db"],
  on: {
    "client.sent": (_, s) => {
      s.state("client", "waiting");
      s.packet("client", "api", { duration: trip });
    },
    "api.received": (_, s) => s.state("api", "working"),
    "db.asked": (_, s) => {
      s.state("api", "waiting");
      s.packet("api", "db", { duration: trip });
      s.state("db", "reading", { delay: trip });
    },
    "db.timedOut": (_, s) => {
      s.state("db", "failed");
      s.state("api", "backingOff");
    },
    "api.retried": (_, s) => {
      s.state("api", "retrying");
      s.packet("api", "db", { duration: trip });
      s.state("db", "reading", { delay: trip });
    },
    "db.answered": (_, s) => {
      s.state("db", "idle");
      s.packet("db", "api", { duration: trip });
    },
    "api.answered": (_, s) => {
      s.state("api", "idle");
      s.packet("api", "client", { duration: trip });
    },
    "client.received": (_, s) => s.state("client", "done"),
  },
});

export const labels: Record<string, string> = {
  idle: "Idle",
  waiting: "Waiting",
  working: "Working",
  backingOff: "Backing off",
  retrying: "Retrying",
  reading: "Reading",
  failed: "Timed out",
  done: "Has order",
};

export const messages: Record<OrderEvent, string> = {
  "client.sent": "Client asks for the order",
  "api.received": "API gets the request",
  "db.asked": "API asks the database",
  "db.timedOut": "Database times out",
  "api.retried": "API tries again",
  "db.answered": "Database answers",
  "api.answered": "API replies",
  "client.received": "Client has the order",
};

const failing: [OrderEvent, number][] = [
  ["client.sent", 0],
  ["api.received", 12],
  ["db.asked", 15],
  ["db.timedOut", 2015],
  ["api.retried", 2215],
  ["db.answered", 2231],
  ["api.answered", 2236],
  ["client.received", 2248],
];

const working: [OrderEvent, number][] = [
  ["client.sent", 0],
  ["api.received", 12],
  ["db.asked", 15],
  ["db.answered", 21],
  ["api.answered", 26],
  ["client.received", 38],
];

export function createOrderPlayer(fails: boolean) {
  const log = createLog<OrderEvents>();
  for (const [type, at] of fails ? failing : working) log.push({ type, at });
  return createPlayer({ log, scene, pace: { min: 750, max: 1750 } });
}

export type OrderPlayer = ReturnType<typeof createOrderPlayer>;
