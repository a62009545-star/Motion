import {
  createLog,
  createPlayer,
  createScene,
} from "@flowmotion/core";

const trip = { duration: 600 };

export function createDemo() {
  // One log: an AI agent releases a new version, and a test fails on the way.
  const log = createLog();
  log.push({ type: "agent.planned", at: 0 });
  log.push({ type: "release.requested", at: 1800 });
  log.push({ type: "build.started", at: 1850 });
  log.push({ type: "build.passed", at: 48_000 });
  log.push({ type: "tests.failed", at: 95_000 });
  log.push({ type: "agent.retried", at: 97_000 });
  log.push({ type: "tests.started", at: 97_050 });
  log.push({ type: "tests.passed", at: 141_000 });
  log.push({ type: "release.finished", at: 160_000 });
  log.push({ type: "agent.answered", at: 162_000 });

  const scene = createScene({
    nodes: [
      "agent",
      "api",
      "runner",
      "plan",
      "call",
      "read",
      "answer",
      "build",
      "test",
      "ship",
    ],
    on: {
      "agent.planned": (event, s) => {
        s.state("agent", "thinking");
        s.state("plan", "working");
      },
      "release.requested": (event, s) => {
        s.packet("agent", "api", trip);
        s.state("agent", "waiting");
        s.state("plan", "done");
        s.state("call", "working");
      },
      "build.started": (event, s) => {
        s.packet("api", "runner", trip);
        s.state("api", "waiting");
        s.state("runner", "working");
        s.state("build", "working");
      },
      "build.passed": (event, s) => {
        s.state("build", "done");
        s.state("test", "working");
      },
      "tests.failed": (event, s) => {
        s.packet("runner", "api", trip);
        s.packet("api", "agent", { ...trip, delay: 600 });
        s.state("runner", "failed");
        s.state("test", "failed");
        s.state("call", "failed");
        s.state("read", "working");
        s.state("agent", "thinking");
      },
      "agent.retried": (event, s) => {
        s.packet("agent", "api", trip);
        s.state("agent", "waiting");
        s.state("read", "done");
        s.state("call", "working");
      },
      "tests.started": (event, s) => {
        s.packet("api", "runner", trip);
        s.state("runner", "working");
        s.state("test", "working");
      },
      "tests.passed": (event, s) => {
        s.state("test", "done");
        s.state("ship", "working");
      },
      "release.finished": (event, s) => {
        s.packet("runner", "api", trip);
        s.packet("api", "agent", { ...trip, delay: 600 });
        s.state("runner", "done");
        s.state("ship", "done");
        s.state("call", "done");
        s.state("api", "done");
        s.state("agent", "writing");
        s.state("answer", "working");
      },
      "agent.answered": (event, s) => {
        s.state("agent", "done");
        s.state("answer", "done");
      },
    },
  });

  return createPlayer({
    log,
    scene,
    pace: { min: 1000, max: 1500 },
    startAt: 5700,
  });
}
