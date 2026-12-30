import {
  createLog,
  createPlayer,
  createScene,
} from "@flowmotion/core";

export function createDemo({
  outcome = "answer",
}: { outcome?: "answer" | "error" } = {}) {
  const log = createLog();
  log.push({ type: "agent.asked", at: 0 });
  log.push({ type: "tool.called", at: 800 });
  if (outcome === "error") {
    log.push({ type: "tool.failed", at: 1900 });
  } else {
    log.push({ type: "tool.returned", at: 1900 });
    log.push({ type: "agent.answered", at: 2700 });
  }

  const scene = createScene({
    nodes: ["agent", "tool"],
    on: {
      "agent.asked": (event, s) =>
        s.state("agent", "thinking"),
      "tool.called": (event, s) => {
        s.state("agent", "waiting");
        s.state("tool", "running");
      },
      "tool.returned": (event, s) => {
        s.state("agent", "writing");
        s.state("tool", "done");
      },
      "tool.failed": (event, s) => {
        s.state("agent", "stuck");
        s.state("tool", "failed");
      },
      "agent.answered": (event, s) =>
        s.state("agent", "done"),
    },
  });

  return createPlayer({ log, scene, startAt: 1900 });
}
