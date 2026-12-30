# @flowmotion/core

Turn live events into motion you can pause, rewind and replay. Not on npm yet, and the API may still change.

The picture at any moment is worked out from the event log and the time, and nothing else. Rewinding, replaying and watching live therefore show the same thing.

```ts
import { createLog, createPlayer, createScene } from "@flowmotion/core";
import { mount } from "@flowmotion/core/dom";

const log = createLog();

const scene = createScene({
  nodes: ["client", "api"],
  on: {
    "request.sent": (event, s) => {
      s.state("client", "waiting");
      s.packet("client", "api", { duration: 400 });
    },
  },
});

const player = createPlayer({ log, scene, pace: { min: 400, max: 2000 } });
mount(player, document.querySelector("#flow"));

player.goLive();
log.push({ type: "request.sent" });
```

```html
<div id="flow">
  <div data-flow-node="client">Client <span data-flow-label></span></div>
  <div data-flow-link="client api" style="position: relative"></div>
  <div data-flow-node="api">API <span data-flow-label></span></div>
</div>
```

You style the nodes, links and `[data-flow-packet]` elements yourself.

## Rules

- An event handler must do the same thing every time it sees the same event. Don't read the clock, use random numbers or make requests inside one.
- `pace` changes the time between events on screen. `event.at` always keeps the original time.
- In live mode, a burst of events closer together than `pace.min` makes the picture fall behind. `goLive()` jumps to the newest event.
- An event that arrives out of order is put where it belongs, so the picture after it can change. `onLate` tells you when that happens.

## Without a log

`createSequence` takes steps you write by hand and gives you the same player, and `stagger` works out delays for a group.
