"use client";

import { createLog, createScene } from "@flowmotion/core";
import {
  Flow,
  FlowLabel,
  FlowLink,
  FlowNode,
  FlowTimeline,
  usePlayer,
  usePlayerValue,
} from "@flowmotion/react";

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

function sendRequest() {
  log.push({ type: "request.sent" });
  setTimeout(() => log.push({ type: "request.answered" }), 1000);
}

export function Requests() {
  const player = usePlayer({ log, scene, pace: { min: 700, max: 2000 } });
  const live = usePlayerValue(player, (p) => p.state.live);

  return (
    <Flow player={player}>
      <div className="flow-row">
        <FlowNode node="client" className="flow-node">
          Client <FlowLabel />
        </FlowNode>
        <FlowLink from="client" to="api" className="flow-link" />
        <FlowNode node="api" className="flow-node">
          API <FlowLabel />
        </FlowNode>
      </div>
      <FlowTimeline player={player} />
      <button
        onClick={() => {
          player.goLive();
          sendRequest();
        }}
      >
        Send a request
      </button>
      <p>{live ? "Following live" : "Not live"}</p>
    </Flow>
  );
}
