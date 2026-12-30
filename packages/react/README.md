# @flowmotion/react

React components and hooks for FlowMotion. Not on npm yet, and the API may still change.

```tsx
"use client";

import { createLog, createScene } from "@flowmotion/core";
import { Flow, FlowLabel, FlowLink, FlowNode, FlowTimeline, usePlayer } from "@flowmotion/react";

const log = createLog();
const scene = createScene({
  nodes: ["client", "api"],
  on: {
    "request.sent": (event, s) => {
      s.state("client", "waiting");
      s.packet("client", "api");
    },
  },
});

export function Requests() {
  const player = usePlayer({ log, scene });
  return (
    <Flow player={player}>
      <FlowNode node="client">Client <FlowLabel /></FlowNode>
      <FlowLink from="client" to="api" style={{ position: "relative" }} />
      <FlowNode node="api">API <FlowLabel /></FlowNode>
      <FlowTimeline player={player} />
    </Flow>
  );
}
```

React renders the first frame, on the server too. After that the engine draws without re-rendering your components.
