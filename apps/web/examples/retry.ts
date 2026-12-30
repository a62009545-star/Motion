import {
  createLog,
  createPlayer,
  createScene,
} from "@flowmotion/core";

export function createDemo({ timeout = 2000 } = {}) {
  const log = createLog();
  const retryAt = 15 + timeout + 200;
  log.push({ type: "client.sent", at: 0 });
  log.push({ type: "db.asked", at: 15 });
  log.push({ type: "db.timedOut", at: 15 + timeout });
  log.push({ type: "api.retried", at: retryAt });
  log.push({ type: "db.answered", at: retryAt + 16 });
  log.push({ type: "client.received", at: retryAt + 28 });

  const scene = createScene({
    nodes: ["client", "api", "db"],
    on: {
      "client.sent": (event, s) => {
        s.state("client", "waiting");
        s.packet("client", "api", { duration: 600 });
      },
      "db.asked": (event, s) => {
        s.state("api", "waiting");
        s.packet("api", "db", { duration: 600 });
        s.state("db", "reading", { delay: 600 });
      },
      "db.timedOut": (event, s) => {
        s.state("db", "failed");
        s.state("api", "backing off");
      },
      "api.retried": (event, s) => {
        s.state("api", "retrying");
        s.packet("api", "db", { duration: 600 });
        s.state("db", "reading", { delay: 600 });
      },
      "db.answered": (event, s) => {
        s.state("db", "idle");
        s.packet("db", "api", { duration: 600 });
      },
      "client.received": (event, s) => {
        s.state("api", "idle");
        s.packet("api", "client", { duration: 600 });
        s.state("client", "done", { delay: 600 });
      },
    },
  });

  // Short gaps are stretched and long ones cut, so all of it can be followed.
  return createPlayer({
    log,
    scene,
    pace: { min: 900, max: 1800 },
    startAt: 2700,
  });
}
