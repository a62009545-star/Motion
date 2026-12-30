// @vitest-environment happy-dom
import { type Clock, createLog, createScene } from "@flowmotion/core";
import { act, StrictMode, useEffect } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Flow, FlowLabel, FlowLink, FlowNode, FlowTimeline, usePlayer, usePlayerValue } from "../src/index.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const scene = createScene({
  nodes: { client: { values: { x: 5, glow: 1 } }, api: {} },
  on: {
    ask: (_, s) => {
      s.packet("client", "api", { duration: 200 });
      s.state("api", "busy");
    },
  },
});
const makeLog = () => createLog({ version: 1, events: [{ type: "idle", at: 0 }, { type: "ask", at: 1000 }] });
const clock: Clock = { now: () => 0, request: () => 0, cancel: () => {} };
const labels = { busy: "Working", idle: "Idle" };

let log = makeLog();
let player: ReturnType<typeof usePlayer>;
function App({ startAt = 0 }: { startAt?: number }) {
  const mine = usePlayer({ log, scene, clock, startAt });
  useEffect(() => {
    player = mine;
  });
  const status = usePlayerValue(mine, (p) => p.state.status);
  return (
    <Flow player={mine} labels={labels} reducedMotion={false} pauseOffscreen={false}>
      <FlowNode node="client" style={{ color: "red" }} />
      <FlowLink from="client" to="api" />
      <FlowNode node="api">
        <FlowLabel />
      </FlowNode>
      <FlowTimeline player={mine} />
      <p>{status}</p>
    </Flow>
  );
}

let host: HTMLElement;
beforeEach(() => {
  log = makeLog();
  host = document.createElement("div");
  document.body.append(host);
});
afterEach(() => host.remove());
const label = () => host.querySelector("[data-flow-label]")!.textContent;

it("renders a real frame on the server and hydrates without complaints", async () => {
  const html = renderToString(<App startAt={1100} />);
  expect(html).toContain("Working");
  expect(html).toContain("translateX(5px)");
  expect(html).toContain("--glow:1");
  host.innerHTML = html;
  const error = vi.spyOn(console, "error");
  const root = await act(() => hydrateRoot(host, <App startAt={1100} />));
  expect(error).not.toHaveBeenCalled();
  expect(host.querySelectorAll("[data-flow-packet]")).toHaveLength(1);
  await act(() => root.unmount());
});

it("follows the player in strict mode, and re-rendering leaves the picture alone", async () => {
  const root = createRoot(host);
  const app = () => (
    <StrictMode>
      <App />
    </StrictMode>
  );
  await act(() => root.render(app()));
  expect(label()).toBe("Idle");
  await act(() => player.seek(1050));
  expect(label()).toBe("Working");
  await act(() => root.render(app()));
  expect(label()).toBe("Working");
  await act(() => player.play());
  expect(host.querySelector("p")!.textContent).toBe("playing");
  await act(() => void log.push({ type: "ask", at: 5000 }));
  expect(host.querySelector("input")!.max).toBe("5200");
  await act(() => root.unmount());
});

it("seeks when the timeline is moved, even while playing", async () => {
  const root = createRoot(host);
  await act(() => root.render(<App />));
  await act(() => player.play());
  const input = host.querySelector("input")!;
  await act(() => {
    input.value = "1100";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(player.state.time).toBe(1100);
  expect(input.getAttribute("aria-valuetext")).toBe("ask");
  await act(() => root.unmount());
});

it("stops listening to the log when it goes away, and makes a new player for a new log", async () => {
  const root = createRoot(host);
  await act(() => root.render(<App />));
  const old = player;
  const oldLog = log;
  log = makeLog();
  await act(() => root.render(<App />));
  expect(player).not.toBe(old);
  oldLog.push({ type: "ask", at: 9000 });
  expect(old.marks).toHaveLength(2);
  await act(() => root.unmount());
  log.push({ type: "ask", at: 9000 });
  expect(player.marks).toHaveLength(2);
});

it("explains a component in the wrong place", () => {
  expect(() => renderToString(<FlowNode node="api" />)).toThrow("<FlowNode> must be inside <Flow>.");
});
