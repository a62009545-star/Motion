import {
  createLog,
  createPlayer,
  createScene,
} from "@flowmotion/core";
import { mount } from "@flowmotion/core/dom";

const log = createLog();
const scene = createScene({
  nodes: ["client", "api"],
  on: {
    "request.sent": (event, s) => {
      s.state("client", "waiting");
      s.packet("client", "api", { duration: 600 });
    },
    "request.answered": (event, s) => {
      s.packet("api", "client", { duration: 600 });
      s.state("client", "done", { delay: 600 });
    },
  },
});
// ---
const player = createPlayer({
  log,
  scene,
  pace: { min: 700, max: 2000 },
});
mount(player, document.querySelector("#flow"));
player.goLive();

log.push({ type: "request.sent" });
setTimeout(
  () => log.push({ type: "request.answered" }),
  1000,
);
