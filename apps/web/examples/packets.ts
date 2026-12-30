import {
  createLog,
  createPlayer,
  createScene,
  linear,
} from "@flowmotion/core";

type Job = { worker: string };

export function createDemo({ duration = 900 } = {}) {
  const log = createLog<{
    "job.sent": Job;
    "job.done": Job;
  }>();
  const workers = ["one", "two", "three"];
  for (let i = 0; i < 9; i++) {
    const worker = workers[i % 3]!;
    log.push({
      type: "job.sent",
      at: i * 300,
      data: { worker },
    });
    log.push({
      type: "job.done",
      at: i * 300 + 1500,
      data: { worker },
    });
  }

  const scene = createScene<{
    "job.sent": Job;
    "job.done": Job;
  }>({
    nodes: ["queue", ...workers],
    on: {
      "job.sent": ({ data }, s) => {
        s.packet("queue", data.worker, {
          duration,
          ease: linear,
        });
        s.state(data.worker, "working", {
          delay: duration,
        });
      },
      "job.done": ({ data }, s) => {
        s.packet(data.worker, "queue", {
          duration,
          ease: linear,
        });
        s.state(data.worker, "idle");
      },
    },
  });

  return createPlayer({ log, scene, startAt: 1650 });
}
