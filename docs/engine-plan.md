# FlowMotion engine plan

Status: the build order is done, in `packages/core` and `packages/react`. This is the plan as approved; the package READMEs and the site's docs describe the API as built.

## The main idea

The picture at any moment is worked out from two things only: the event log and the time.

```
picture = draw(log, time)
```

Nothing is stored as "the current animation". Rewinding, replaying, opening a saved run and watching live all ask the same question, so they get the same answer.

One rule protects this: **the picture at time T may use only events that happened at or before T.** Without it, a replay would differ from what people saw live.

## What a first program looks like

```ts
import { createLog, createPlayer, createScene } from "@flowmotion/core";
import { mount } from "@flowmotion/core/dom";

const log = createLog();

const scene = createScene({
  nodes: ["client", "api", "db"],
  on: {
    "request.sent": (event, s) => {
      s.state("client", "waiting");
      s.packet("client", "api", { duration: 400 });
    },
    "db.timeout": (event, s) => s.state("db", "failed"),
  },
});

const player = createPlayer({ log, scene, pace: { min: 400, max: 2000 } });
mount(player, document.querySelector("#flow")!);

log.push({ type: "request.sent", at: Date.now(), data: { order: 42 } });

player.pause();
player.seek(1200);
player.play();
```

In React:

```tsx
<FlowPlayer log={log} scene={scene}>
  <FlowNode id="client" />
  <FlowNode id="api" />
  <Timeline />
</FlowPlayer>
```

## The parts

| Part | What it does |
| --- | --- |
| Log | Holds timestamped events in order. Accepts late ones. Saves to and loads from JSON, with a version number. |
| Player | Play, pause, seek, speed, reverse, and "live", which follows the newest event. While paused it keeps recording. |
| Pace | Sets the shortest and longest gap between events on screen. A 40 ms request becomes visible, and a 30 s wait doesn't stall the replay. Original timestamps are kept. |
| Scene | Turns each event into node states, packets and value changes. |
| Motion | Easing curves and springs, both computed directly for any time. An interrupted spring keeps its position and speed. |
| Sequence and stagger | The same motion without a log, for animations you write by hand. |
| DOM output | Writes the picture to HTML and SVG. Pauses off screen. |
| Reduced motion | Same states and same timeline, without movement: values change at once and packets become a highlighted link. |
| React package | Hooks and components. Renders a real frame on the server, so pages work before JavaScript loads. |

`core` has no dependencies and doesn't touch the DOM except in `core/dom`.

## Rules for people using it

- Event handlers must give the same result every time: no `Date.now()`, `Math.random()` or network calls inside them.
- A late event is placed where it belongs, so the picture after that point can change. The player reports when this happens.
- A step with no known end, such as a pending request, is shown as a state ("waiting"), not as a packet that guesses its arrival.

## What was tested first

A throwaway experiment, not kept in this repository, ran the main idea on 2,000 generated events:

- 20,000 jumps to random times matched a straight play-through exactly.
- 1,100 live pictures matched their replays exactly.
- Interrupted springs had no visible jump in position or speed.
- The spring formula stayed within 0.005 px of a step-by-step simulation on a 100 px move.
- A late event and a JSON round trip gave the same result as the original.

It covered one moving value with one spring setting. It did not test drawing, many elements, speed or memory.

## Version 0.1

In: everything in the parts table.

Planned, and labelled that way on the site: importing OpenTelemetry traces, a WebSocket helper, automatic node layout, canvas output for very large scenes, Vue and Svelte packages.

Not planned: scroll-driven animation, layout transitions, gestures, SVG morphing, text splitting. GSAP and Motion already cover these, and the site says so.

## Build order

1. **Log, player and pace.** Done when random jumps match play-through, live matches replay, and saved logs reload the same.
2. **Easing, springs, scene.** Done when interruptions are smooth and every spring type matches a simulation.
3. **DOM output and the live hero.** The site's hero gets failure, pause and a draggable timeline. **Stop for review.**
4. **React package.** Done when it renders on the server and passes in strict mode.
5. **Sequence, stagger and reduced motion.** Done when each home page demo has the API it needs.
6. **Package check.** Install the packed files into an empty project, then run the benchmarks.

After step 6 the rest of the site can be built: home page demos, docs, examples, playground, easing page and changelog.

## Risks

- **Size and speed are unknown.** They get measured in step 6 and published as measured.
- **Very long logs.** A late event recalculates everything after it. If that is slow in practice, work will be saved in chunks.
- **Pace can surprise people.** Screen time differs from real time, so the timeline must show the original timestamps.

## Decisions

- **Licence:** MIT.
- **Package names:** `@flowmotion/core` and `@flowmotion/react`. The owner still has to register the `flowmotion` scope on npm.
- **Scope of version 0.1:** as listed above.
