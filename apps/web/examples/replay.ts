import {
  createLog,
  createPlayer,
  createScene,
} from "@flowmotion/core";

export function createDemo() {
  const log = createLog();
  const scene = createScene({
    nodes: ["browser", "server"],
    on: {
      "request.sent": (event, s) => {
        s.state("browser", "waiting");
        s.packet("browser", "server", { duration: 500 });
        s.state("server", "working", { delay: 500 });
      },
      "request.answered": (event, s) => {
        s.state("server", "idle");
        s.packet("server", "browser", { duration: 500 });
        s.state("browser", "done", { delay: 500 });
      },
    },
  });

  const player = createPlayer({
    log,
    scene,
    pace: { min: 500, max: 1500 },
  });

  function send() {
    log.push({ type: "request.sent" });
    setTimeout(
      () => log.push({ type: "request.answered" }),
      900,
    );
  }

  return { player, send };
}
